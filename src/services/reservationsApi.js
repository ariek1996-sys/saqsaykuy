import { createHttpClient } from './httpClient.js';

/**
 * Servicio HTTP unificado con Axios para la agenda interna (/api/reservations).
 * Soporta los 3 backends del proyecto (Vinext/D1 en Render, PHP/MySQL en XAMPP y Laravel REST):
 * - Timeout nativo de Axios (DEFAULT_TIMEOUT_MS = 8000 ms)
 * - Reintento automático exclusivo para GET idempotentes ante fallos transitorios (red/5xx)
 * - Mutaciones (POST/PUT/PATCH/DELETE) estrictamente sin reintentos para preservar bloqueo optimista
 * - Cancelación vía AbortController (`signal`) y normalización global de errores 409/red/timeout
 */

const DEFAULT_TIMEOUT_MS = 8000;

export function getReservationsEndpoint() {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE) {
      return import.meta.env.VITE_API_BASE;
    }
  } catch {}
  try {
    if (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_BASE) {
      return process.env.NEXT_PUBLIC_API_BASE;
    }
  } catch {}
  return '/api/reservations';
}

function normalizeReservationsError(error) {
  const code = error?.code;
  if (
    code === 'ECONNABORTED' ||
    code === 'ETIMEDOUT' ||
    /timeout/i.test(String(error?.message || ''))
  ) {
    const timeoutErr = new Error('La solicitud tardó demasiado. Intenta nuevamente.');
    timeoutErr.code = 'ETIMEDOUT';
    timeoutErr.status = 0;
    return timeoutErr;
  }

  if (error?.response) {
    const status = error.response.status || 0;
    const rawData = error.response.data;
    let message = 'No se pudo procesar la reserva.';

    if (rawData && typeof rawData === 'object') {
      message = rawData.error || rawData.message || message;
    } else if (typeof rawData === 'string' && rawData.trim()) {
      try {
        const parsed = JSON.parse(rawData);
        message = parsed?.error || parsed?.message || message;
      } catch {
        message = 'Error del servidor';
      }
    }

    const httpErr = new Error(message);
    httpErr.status = status;
    httpErr.code = code;
    httpErr.retries = error?.config?.__retryCount || 0;
    return httpErr;
  }

  const netErr = new Error('Sin conexión con el servidor. Comprueba tu red.');
  netErr.status = 0;
  netErr.code = code || 'ERR_NETWORK';
  netErr.retries = error?.config?.__retryCount || 0;
  return netErr;
}

export function createReservationsClient({
  timeoutMs = DEFAULT_TIMEOUT_MS,
  maxRetries = 1,
  retryDelayMs = 200,
  adapter
} = {}) {
  return createHttpClient({
    timeout: timeoutMs,
    headers: { Accept: 'application/json' },
    maxRetries,
    retryDelayMs,
    // Reintentar únicamente lecturas GET idempotentes ante errores transitorios (nunca timeouts ni mutaciones)
    shouldRetry: (error) => {
      const method = String(error?.config?.method || 'get').toLowerCase();
      if (method !== 'get') return false;
      if (error?.code === 'ECONNABORTED' || /timeout/i.test(String(error?.message || ''))) {
        return false;
      }
      const status = error?.response?.status || 0;
      return !error?.response || status >= 500 || status === 429;
    },
    cancelMessage: 'Solicitud de agenda cancelada.',
    normalizeError: normalizeReservationsError,
    adapter
  });
}

export const reservationsHttpClient = createReservationsClient();

export async function reservationsRequest(
  method = 'GET',
  body,
  {
    client = reservationsHttpClient,
    timeoutMs,
    endpoint = getReservationsEndpoint(),
    signal
  } = {}
) {
  const normalizedMethod = String(method || 'GET').toUpperCase();
  const hasBody = body !== undefined && body !== null;

  const response = await client.request({
    url: endpoint,
    method: normalizedMethod,
    ...(typeof timeoutMs === 'number' ? { timeout: timeoutMs } : {}),
    ...(signal ? { signal } : {}),
    ...(hasBody
      ? {
          data: body,
          headers: { 'Content-Type': 'application/json' }
        }
      : {})
  });

  if (response.data && typeof response.data === 'object') {
    return response.data;
  }
  return { error: 'Error del servidor' };
}

export const reservationsApi = {
  list: (opts) => reservationsRequest('GET', undefined, opts),
  create: (draft, opts) => reservationsRequest('POST', draft, opts),
  update: (draft, opts) => reservationsRequest('PUT', draft, opts),
  cancel: (payload, opts) => reservationsRequest('DELETE', payload, opts),
  toggleTableBlock: (payload, opts) => reservationsRequest('PATCH', payload, opts)
};
