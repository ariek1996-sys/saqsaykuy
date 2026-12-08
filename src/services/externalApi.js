import axios from 'axios';
import { createHttpClient } from './httpClient.js';

/**
 * Servicio de Consumo de API Externa con Axios: Feriados Oficiales del Perú (Nager.Date)
 * Reutiliza createHttpClient para aplicar:
 * - Instancia dedicada (baseURL + timeout)
 * - Cancelación de peticiones vía AbortController (`signal`)
 * - Reintentos automáticos (*Retry* con backoff) en el interceptor de respuesta
 * - Respaldo local (fallback) del calendario oficial peruano si no hay conexión
 */

const NAGER_BASE_URL = 'https://date.nager.at/api/v3';

export function createHolidaysClient({ maxRetries = 2, retryDelayMs = 350, adapter } = {}) {
  return createHttpClient({
    baseURL: NAGER_BASE_URL,
    timeout: 6000,
    maxRetries,
    retryDelayMs,
    cancelMessage: 'Solicitud cancelada por nueva consulta.',
    normalizeError: (error) => {
      const normalized = new Error(
        error?.response?.data?.message || error?.message || 'Error al consultar API de feriados'
      );
      normalized.status = error?.response?.status || 0;
      normalized.retries = error?.config?.__retryCount || 0;
      return normalized;
    },
    adapter
  });
}

export const holidaysHttpClient = createHolidaysClient();

/**
 * Calendario oficial de respaldo de feriados fijos del Perú (cuando no hay conexión externa)
 */
export function buildFallbackPeruHolidays(year) {
  const y = Number(year) || new Date().getFullYear();
  return [
    { date: `${y}-01-01`, localName: 'Año Nuevo', name: "New Year's Day" },
    { date: `${y}-05-01`, localName: 'Día del Trabajo', name: 'Labour Day' },
    { date: `${y}-06-07`, localName: 'Batalla de Arica y Día de la Bandera', name: 'Flag Day' },
    { date: `${y}-06-29`, localName: 'Día de San Pedro y San Pablo', name: 'Saint Peter and Saint Paul' },
    { date: `${y}-07-23`, localName: 'Día de la Fuerza Aérea del Perú', name: 'Air Force Day' },
    { date: `${y}-07-28`, localName: 'Fiestas Patrias · Día de la Independencia', name: 'Independence Day' },
    { date: `${y}-07-29`, localName: 'Fiestas Patrias · Gran Parada Militar', name: 'Independence Day Holiday' },
    { date: `${y}-08-06`, localName: 'Batalla de Junín', name: 'Battle of Junín' },
    { date: `${y}-08-30`, localName: 'Santa Rosa de Lima', name: 'Santa Rosa de Lima' },
    { date: `${y}-10-08`, localName: 'Combate de Angamos', name: 'Battle of Angamos' },
    { date: `${y}-11-01`, localName: 'Día de Todos los Santos', name: "All Saints' Day" },
    { date: `${y}-12-08`, localName: 'Inmaculada Concepción', name: 'Immaculate Conception' },
    { date: `${y}-12-09`, localName: 'Batalla de Ayacucho', name: 'Battle of Ayacucho' },
    { date: `${y}-12-25`, localName: 'Navidad', name: 'Christmas Day' }
  ];
}

/**
 * Consulta los feriados públicos del Perú para un año dado usando Axios + AbortController (`signal`).
 * - Si la petición es cancelada (AbortController), propaga el error de cancelación para que
 *   el componente o thunk descarte la respuesta obsoleta.
 * - Si falla por red/servidor tras los reintentos, devuelve el calendario oficial de respaldo.
 */
export async function getPeruHolidays(year = new Date().getFullYear(), { client = holidaysHttpClient, signal } = {}) {
  const targetYear = Number(year) || new Date().getFullYear();

  try {
    const response = await client.get(`/PublicHolidays/${targetYear}/PE`, {
      ...(signal ? { signal } : {})
    });

    const list = Array.isArray(response.data) ? response.data : [];
    if (!list.length) {
      return {
        year: targetYear,
        holidays: buildFallbackPeruHolidays(targetYear),
        source: 'Calendario local (respaldo)',
        retries: 0,
        latencyMs: response.durationMs ?? null
      };
    }

    const holidays = list
      .filter((h) => h?.date && (h?.localName || h?.name))
      .map((h) => ({
        date: String(h.date),
        localName: String(h.localName || h.name),
        name: String(h.name || h.localName)
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      year: targetYear,
      holidays,
      source: 'Nager.Date API (Axios)',
      retries: response.config?.__retryCount || 0,
      latencyMs: response.durationMs ?? null
    };
  } catch (err) {
    if (err?.isCanceled || err?.code === 'ERR_CANCELED' || axios.isCancel(err)) {
      throw err;
    }
    return {
      year: targetYear,
      holidays: buildFallbackPeruHolidays(targetYear),
      source: 'Calendario local (respaldo)',
      retries: err?.retries || 0,
      latencyMs: null
    };
  }
}

export function findHolidayByDate(holidays, dateStr) {
  if (!Array.isArray(holidays) || !dateStr) return null;
  return holidays.find((h) => h.date === dateStr) || null;
}

export function getUpcomingHolidays(holidays, fromDateStr, limit = 3) {
  if (!Array.isArray(holidays) || !fromDateStr) return [];
  return holidays.filter((h) => h.date >= fromDateStr).slice(0, limit);
}
