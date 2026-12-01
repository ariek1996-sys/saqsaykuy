import test from 'node:test';
import assert from 'node:assert/strict';
import { reservationsFetch } from '../src/services/reservationsApi.js';
import {
  getBarrancoWeather,
  getPenExchangeRate,
  getChefInspiration,
  FALLBACK_WEATHER,
  FALLBACK_EXCHANGE_RATE,
  FALLBACK_CHEF_INSPIRATION
} from '../src/services/externalApi.js';
import { formatCurrency } from '../src/data/constants.js';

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

test('Axios externalApi aplica respaldos (fallback) ante fallos de red en APIs externas', async () => {
  const failingClient = {
    async get() {
      throw new Error('Network Error');
    }
  };

  const weather = await getBarrancoWeather(failingClient);
  const fx = await getPenExchangeRate(failingClient);
  const chef = await getChefInspiration(failingClient);

  assert.equal(weather.source, FALLBACK_WEATHER.source);
  assert.equal(fx.usdRate, FALLBACK_EXCHANGE_RATE.usdRate);
  assert.equal(chef.title, FALLBACK_CHEF_INSPIRATION.title);
});

test('Axios externalApi recomienda Salón Principal cuando hay llovizna en Barranco', async () => {
  const rainyClient = {
    async get() {
      return {
        durationMs: 28,
        data: {
          current: {
            temperature_2m: 17.6,
            relative_humidity_2m: 89,
            weather_code: 53,
            wind_speed_10m: 14.4
          }
        }
      };
    }
  };

  const weather = await getBarrancoWeather(rainyClient);
  assert.equal(weather.temperature, 18);
  assert.equal(weather.terraceIdeal, false);
  assert.match(weather.recommendation, /Salón Principal/);
});

test('formatCurrency convierte correctamente PEN y USD para el Context API de moneda', () => {
  assert.equal(formatCurrency(48, 'PEN', 0.27), 'S/ 48.00');
  assert.equal(formatCurrency(50, 'USD', 0.27), 'US$ 13.50');
  assert.equal(formatCurrency(18.5, 'PEN', 0.27), 'S/ 18.50');
});
