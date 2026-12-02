/**
 * Servicio HTTP con Fetch API nativa para la agenda interna (/api/reservations).
 * Incluye control de timeout mediante AbortController y normalización de errores HTTP.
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

export async function reservationsFetch(method = 'GET', body, { fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS, endpoint = getReservationsEndpoint() } = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('Fetch API no disponible en este entorno.');
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  let res;
  try {
    res = await fetchImpl(endpoint, {
      method,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      ...(controller ? { signal: controller.signal } : {}),
      ...(body ? { body: JSON.stringify(body) } : {})
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('La solicitud tardó demasiado. Intenta nuevamente.');
    }
    throw new Error('Sin conexión con el servidor. Comprueba tu red.');
  } finally {
    if (timer) clearTimeout(timer);
  }

  const data = await res.json().catch(() => ({ error: 'Error del servidor' }));
  if (!res.ok) {
    const error = new Error(data.error || 'No se pudo procesar la reserva.');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const reservationsApi = {
  list: (opts) => reservationsFetch('GET', undefined, opts),
  create: (draft, opts) => reservationsFetch('POST', draft, opts),
  update: (draft, opts) => reservationsFetch('PUT', draft, opts),
  cancel: (payload, opts) => reservationsFetch('DELETE', payload, opts),
  toggleTableBlock: (payload, opts) => reservationsFetch('PATCH', payload, opts)
};
