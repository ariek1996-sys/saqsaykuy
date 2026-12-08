import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import {
  createReservationsClient,
  reservationsRequest,
  reservationsApi
} from '../src/services/reservationsApi.js';
import {
  createHolidaysClient,
  getPeruHolidays,
  findHolidayByDate,
  getUpcomingHolidays
} from '../src/services/externalApi.js';
import { formatSoles } from '../src/data/constants.js';
import {
  ADMIN_CRED_STORAGE_KEY,
  verifyAdminCredentials,
  changeAdminPassword
} from '../src/services/adminAuth.js';

test('Axios (reservationsApi) procesa respuestas GET/POST/PATCH/DELETE y errores 409/red/timeout/cancelación', async () => {
  // 1. Respuesta exitosa GET + reintento automático idempotente tras fallo 503
  let getAttempts = 0;
  const getClient = createReservationsClient({
    maxRetries: 1,
    retryDelayMs: 0,
    adapter: async (config) => {
      getAttempts += 1;
      if (getAttempts === 1) {
        const err = new Error('Service Unavailable');
        err.config = config;
        err.response = { status: 503, data: { error: 'Agenda ocupada' } };
        throw err;
      }
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: { rows: [{ id: '1', name: 'Diego' }], blockedTables: [] }
      };
    }
  });
  const okData = await reservationsApi.list({ client: getClient });
  assert.equal(getAttempts, 2);
  assert.equal(okData.rows.length, 1);

  // 2. Conflicto HTTP 409 conserva mensaje y código de estado y NO reintenta mutaciones POST
  let postAttempts = 0;
  const postClient = createReservationsClient({
    maxRetries: 2,
    retryDelayMs: 0,
    adapter: async (config) => {
      postAttempts += 1;
      const err = new Error('Conflict');
      err.config = config;
      err.response = { status: 409, data: { error: 'Esta mesa ya está reservada en ese horario.' } };
      throw err;
    }
  });
  await assert.rejects(
    () => reservationsApi.create({ name: 'Test' }, { client: postClient }),
    (err) => err.status === 409 && /reservada/.test(err.message)
  );
  assert.equal(postAttempts, 1);

  // 3. PATCH (bloqueo de mesa) y DELETE (cancelación) envían cuerpo JSON válido con Content-Type
  const recorded = [];
  const mutClient = createReservationsClient({
    adapter: async (config) => {
      recorded.push({
        method: config.method,
        data: JSON.parse(config.data),
        contentType: config.headers?.get?.('Content-Type') || config.headers?.['Content-Type']
      });
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: { blockedTables: [{ table: 4, reason: 'Mantenimiento' }] }
      };
    }
  });
  const patchRes = await reservationsApi.toggleTableBlock(
    { table: 4, blocked: true, reason: 'Mantenimiento' },
    { client: mutClient }
  );
  await reservationsApi.cancel({ id: 'res-1', version: 1 }, { client: mutClient });
  assert.equal(patchRes.blockedTables[0].table, 4);
  assert.equal(recorded[0].method, 'patch');
  assert.equal(recorded[0].data.table, 4);
  assert.equal(recorded[1].method, 'delete');
  assert.equal(recorded[1].data.id, 'res-1');

  // 4. Fallo de red devuelve mensaje amigable
  const offlineClient = createReservationsClient({
    maxRetries: 0,
    adapter: async (config) => {
      const err = new Error('Network Error');
      err.code = 'ERR_NETWORK';
      err.config = config;
      throw err;
    }
  });
  await assert.rejects(
    () => reservationsRequest('GET', undefined, { client: offlineClient }),
    /Sin conexión con el servidor/
  );

  // 5. Timeout nativo de Axios (ECONNABORTED) sin reintentos
  const timeoutClient = createReservationsClient({
    maxRetries: 1,
    adapter: async (config) => {
      const err = new Error(`timeout of ${config.timeout}ms exceeded`);
      err.code = 'ECONNABORTED';
      err.config = config;
      throw err;
    }
  });
  await assert.rejects(
    () => reservationsRequest('GET', undefined, { client: timeoutClient, timeoutMs: 15 }),
    /tardó demasiado/
  );

  // 6. Cancelación vía AbortController (ERR_CANCELED) sin reintentos
  const controller = new AbortController();
  const abortClient = createReservationsClient({
    maxRetries: 2,
    adapter: (config) =>
      new Promise((_resolve, reject) => {
        config.signal?.addEventListener('abort', () => {
          reject(new axios.CanceledError('Canceled', 'ERR_CANCELED', config));
        });
        setTimeout(() => controller.abort(), 10);
      })
  });
  await assert.rejects(
    () => reservationsApi.list({ client: abortClient, signal: controller.signal }),
    (err) => err.code === 'ERR_CANCELED' || err.isCanceled === true
  );
});

test('Axios (getPeruHolidays) reintenta automáticamente tras fallo 503 y parsea feriados del Perú', async () => {
  let attempts = 0;
  const client = createHolidaysClient({
    maxRetries: 2,
    retryDelayMs: 0,
    adapter: async (config) => {
      attempts += 1;
      if (attempts === 1) {
        const err = new Error('Service Unavailable');
        err.config = config;
        err.response = { status: 503, data: { message: 'Temporalmente no disponible' } };
        throw err;
      }
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: [
          { date: '2026-07-28', localName: 'Día de la Independencia', name: 'Independence Day' },
          { date: '2026-12-25', localName: 'Navidad', name: 'Christmas Day' }
        ]
      };
    }
  });

  const result = await getPeruHolidays(2026, { client });
  assert.equal(attempts, 2);
  assert.equal(result.retries, 1);
  assert.equal(result.source, 'Nager.Date API (Axios)');
  assert.equal(result.holidays.length, 2);
  assert.equal(findHolidayByDate(result.holidays, '2026-07-28')?.localName, 'Día de la Independencia');
  assert.equal(getUpcomingHolidays(result.holidays, '2026-08-01', 2).length, 1);
});

test('Axios (getPeruHolidays) cancela la solicitud en curso con AbortController sin realizar reintentos', async () => {
  let attempts = 0;
  const controller = new AbortController();

  const client = createHolidaysClient({
    maxRetries: 2,
    retryDelayMs: 0,
    adapter: (config) =>
      new Promise((_resolve, reject) => {
        attempts += 1;
        config.signal?.addEventListener('abort', () => {
          reject(new axios.CanceledError('Canceled', 'ERR_CANCELED', config));
        });
        setTimeout(() => controller.abort(), 10);
      })
  });

  await assert.rejects(
    () => getPeruHolidays(2026, { client, signal: controller.signal }),
    (err) => err.code === 'ERR_CANCELED' || err.isCanceled === true
  );
  assert.equal(attempts, 1);
});

test('Axios (getPeruHolidays) aplica calendario peruano de respaldo si agota reintentos offline', async () => {
  let attempts = 0;
  const client = createHolidaysClient({
    maxRetries: 1,
    retryDelayMs: 0,
    adapter: async (config) => {
      attempts += 1;
      const err = new Error('Network Error');
      err.config = config;
      throw err;
    }
  });

  const result = await getPeruHolidays(2026, { client });
  assert.equal(attempts, 2); // 1 intento inicial + 1 reintento automático
  assert.equal(result.source, 'Calendario local (respaldo)');
  assert.ok(findHolidayByDate(result.holidays, '2026-07-28'));
  assert.ok(findHolidayByDate(result.holidays, '2026-12-25'));
});

test('formatSoles formatea precios correctamente en Soles peruanos', () => {
  assert.equal(formatSoles(48), 'S/ 48.00');
  assert.equal(formatSoles(18.5), 'S/ 18.50');
});

test('adminAuth valida la nueva contraseña por hash y permite cambiarla desde Configuración', () => {
  const mem = new Map();
  const storage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };

  // Contraseña anterior desactivada
  assert.equal(verifyAdminCredentials('admin', 'admin123', storage), false);

  // Nueva contraseña inicial aceptada para usuario o correo administrativo
  assert.equal(verifyAdminCredentials('admin', 'Saqsaykuy#2026', storage), true);
  assert.equal(verifyAdminCredentials('admin@saqsaykuy.pe', 'Saqsaykuy#2026', storage), true);
  assert.equal(verifyAdminCredentials('otro', 'Saqsaykuy#2026', storage), false);

  // Validaciones de cambio de contraseña
  assert.equal(
    changeAdminPassword(
      { currentPassword: 'wrong', newPassword: 'NuevaClave#99', confirmPassword: 'NuevaClave#99' },
      storage
    ).ok,
    false
  );
  assert.equal(
    changeAdminPassword(
      { currentPassword: 'Saqsaykuy#2026', newPassword: 'corta', confirmPassword: 'corta' },
      storage
    ).ok,
    false
  );
  assert.equal(
    changeAdminPassword(
      { currentPassword: 'Saqsaykuy#2026', newPassword: 'NuevaClave#99', confirmPassword: 'OtraClave#99' },
      storage
    ).ok,
    false
  );

  // Cambio válido: guarda solo hash (no texto plano) y reemplaza la contraseña activa
  const res = changeAdminPassword(
    { currentPassword: 'Saqsaykuy#2026', newPassword: 'NuevaClave#99', confirmPassword: 'NuevaClave#99' },
    storage
  );
  assert.equal(res.ok, true);
  assert.notEqual(mem.get(ADMIN_CRED_STORAGE_KEY), 'NuevaClave#99');
  assert.equal(verifyAdminCredentials('admin', 'Saqsaykuy#2026', storage), false);
  assert.equal(verifyAdminCredentials('admin', 'NuevaClave#99', storage), true);
});
