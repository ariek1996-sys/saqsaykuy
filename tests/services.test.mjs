import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { reservationsFetch } from '../src/services/reservationsApi.js';
import {
  createHolidaysClient,
  getPeruHolidays,
  findHolidayByDate,
  getUpcomingHolidays
} from '../src/services/externalApi.js';
import { formatSoles } from '../src/data/constants.js';

test('Fetch API (reservationsFetch) procesa respuestas exitosas y errores 409/red/timeout', async () => {
  // 1. Respuesta exitosa GET
  const okData = await reservationsFetch('GET', undefined, {
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ rows: [{ id: '1', name: 'Diego' }] })
    })
  });
  assert.equal(okData.rows.length, 1);

  // 2. Conflicto HTTP 409 conserva mensaje y código de estado
  await assert.rejects(
    () =>
      reservationsFetch('POST', { name: 'Test' }, {
        fetchImpl: async () => ({
          ok: false,
          status: 409,
          json: async () => ({ error: 'Esta mesa ya está reservada en ese horario.' })
        })
      }),
    (err) => err.status === 409 && /reservada/.test(err.message)
  );

  // 3. Fallo de red devuelve mensaje amigable
  await assert.rejects(
    () =>
      reservationsFetch('GET', undefined, {
        fetchImpl: async () => {
          throw new TypeError('Failed to fetch');
        }
      }),
    /Sin conexión/
  );

  // 4. Timeout vía AbortController
  await assert.rejects(
    () =>
      reservationsFetch('GET', undefined, {
        timeoutMs: 15,
        fetchImpl: (_url, init) =>
          new Promise((_resolve, reject) => {
            init.signal.addEventListener('abort', () => {
              const abortErr = new Error('Aborted');
              abortErr.name = 'AbortError';
              reject(abortErr);
            });
          })
      }),
    /tardó demasiado/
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
