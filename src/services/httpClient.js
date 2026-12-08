import axios from 'axios';

/**
 * Fábrica compartida de clientes HTTP basados en Axios.
 * Centraliza configuración de timeout, medición de latencia en interceptores,
 * manejo seguro de cancelaciones (AbortController) y política configurable de reintentos.
 */
export function createHttpClient({
  baseURL,
  timeout = 8000,
  headers = { Accept: 'application/json' },
  maxRetries = 0,
  retryDelayMs = 250,
  shouldRetry = (error) => {
    const status = error?.response?.status || 0;
    return !error?.response || status >= 500 || status === 429;
  },
  cancelMessage = 'Solicitud cancelada.',
  normalizeError,
  adapter
} = {}) {
  const instance = axios.create({
    ...(baseURL ? { baseURL } : {}),
    timeout,
    headers,
    ...(adapter ? { adapter } : {})
  });

  // Interceptor de petición: marca de tiempo para auditoría de latencia
  instance.interceptors.request.use((config) => {
    config.metadata = { startTime: Date.now() };
    return config;
  });

  // Interceptor de respuesta: calcula latencia, protege cancelaciones y aplica backoff
  instance.interceptors.response.use(
    (response) => {
      if (response.config?.metadata?.startTime) {
        response.durationMs = Date.now() - response.config.metadata.startTime;
      }
      return response;
    },
    async (error) => {
      if (
        axios.isCancel(error) ||
        error?.code === 'ERR_CANCELED' ||
        error?.name === 'CanceledError' ||
        error?.name === 'AbortError'
      ) {
        const canceled = new Error(cancelMessage);
        canceled.code = 'ERR_CANCELED';
        canceled.isCanceled = true;
        return Promise.reject(canceled);
      }

      const config = error?.config;
      if (config && maxRetries > 0 && shouldRetry(error)) {
        config.__retryCount = (config.__retryCount || 0) + 1;
        if (config.__retryCount <= maxRetries) {
          if (retryDelayMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, retryDelayMs * config.__retryCount));
          }
          return instance(config);
        }
      }

      if (typeof normalizeError === 'function') {
        return Promise.reject(normalizeError(error));
      }

      const fallback = new Error(
        error?.response?.data?.message || error?.message || 'Error en la solicitud HTTP'
      );
      fallback.status = error?.response?.status || 0;
      fallback.code = error?.code;
      fallback.retries = config?.__retryCount || 0;
      return Promise.reject(fallback);
    }
  );

  return instance;
}
