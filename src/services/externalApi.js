import axios from 'axios';
import { describeWeatherCode } from '../data/constants.js';

/**
 * Servicio de Consumo de APIs Externas con Axios
 * Configura una instancia dedicada con timeout e interceptores de petición/respuesta,
 * integrando tres APIs públicas HTTPS con respaldo (fallback) ante desconexión.
 */

export const externalHttpClient = axios.create({
  timeout: 6000,
  headers: {
    Accept: 'application/json'
  }
});

// Interceptor de petición: registra marca de tiempo para auditoría de rendimiento
externalHttpClient.interceptors.request.use((config) => {
  config.metadata = { startTime: Date.now() };
  return config;
});

// Interceptor de respuesta: mide latencia y estandariza errores
externalHttpClient.interceptors.response.use(
  (response) => {
    if (response.config?.metadata?.startTime) {
      response.durationMs = Date.now() - response.config.metadata.startTime;
    }
    return response;
  },
  (error) => {
    const normalized = new Error(
      error.response?.data?.message || error.message || 'Error al consultar API externa'
    );
    normalized.status = error.response?.status || 0;
    normalized.isNetworkError = !error.response;
    return Promise.reject(normalized);
  }
);

// Coordenadas de Barranco, Lima (Restaurante Saqsaykuy)
const OPEN_METEO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=-12.146&longitude=-77.021&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=America/Lima';

const EXCHANGE_RATE_URL = 'https://open.er-api.com/v6/latest/PEN';

const MEALDB_URL = 'https://www.themealdb.com/api/json/v1/1/search.php?s=Ceviche';

export const FALLBACK_WEATHER = {
  location: 'Barranco, Lima',
  temperature: 21,
  humidity: 76,
  windSpeed: 11,
  weatherCode: 1,
  label: 'Mayormente despejado',
  icon: '🌤️',
  terraceIdeal: true,
  recommendation: 'Clima ideal para disfrutar nuestra Terraza al Aire Libre.',
  source: 'fallback',
  updatedAt: null
};

export const FALLBACK_EXCHANGE_RATE = {
  base: 'PEN',
  usdRate: 0.27,
  penPerUsd: 3.70,
  source: 'fallback',
  updatedAt: null
};

export const FALLBACK_CHEF_INSPIRATION = {
  id: 'saqsaykuy-local-1',
  title: 'Ceviche Clásico de Pesca del Día',
  category: 'Cocina Marina Peruana',
  area: 'Perú',
  thumbnail: 'https://images.unsplash.com/photo-1535400255456-984241443b29?auto=format&fit=crop&w=600&q=80',
  pairing: 'Maridaje sugerido: Pisco Sour Quebranta o Chicha Morada artesanal.',
  source: 'fallback'
};

/**
 * 1. API Externa Open-Meteo (Clima en vivo en Barranco, Lima) via Axios
 */
export async function getBarrancoWeather(client = externalHttpClient) {
  try {
    const response = await client.get(OPEN_METEO_URL);
    const current = response.data?.current;
    if (!current || typeof current.temperature_2m !== 'number') {
      return { ...FALLBACK_WEATHER };
    }
    const info = describeWeatherCode(current.weather_code);
    return {
      location: 'Barranco, Lima',
      temperature: Math.round(current.temperature_2m),
      humidity: current.relative_humidity_2m ?? 75,
      windSpeed: Math.round(current.wind_speed_10m ?? 10),
      weatherCode: current.weather_code ?? 1,
      label: info.label,
      icon: info.icon,
      terraceIdeal: info.terraceIdeal,
      recommendation: info.terraceIdeal
        ? 'Clima ideal para reservar en nuestra Terraza al Aire Libre.'
        : 'Sugerimos reservar en nuestro cálido Salón Principal.',
      source: 'Open-Meteo API (Axios)',
      latencyMs: response.durationMs ?? null,
      updatedAt: current.time || new Date().toISOString()
    };
  } catch {
    return { ...FALLBACK_WEATHER };
  }
}

/**
 * 2. API Externa Open ExchangeRate (Tipo de cambio PEN -> USD) via Axios
 */
export async function getPenExchangeRate(client = externalHttpClient) {
  try {
    const response = await client.get(EXCHANGE_RATE_URL);
    const usd = response.data?.rates?.USD;
    if (typeof usd !== 'number' || usd <= 0) {
      return { ...FALLBACK_EXCHANGE_RATE };
    }
    return {
      base: 'PEN',
      usdRate: Number(usd.toFixed(4)),
      penPerUsd: Number((1 / usd).toFixed(2)),
      source: 'ExchangeRate API (Axios)',
      latencyMs: response.durationMs ?? null,
      updatedAt: response.data?.time_last_update_utc || new Date().toISOString()
    };
  } catch {
    return { ...FALLBACK_EXCHANGE_RATE };
  }
}

/**
 * 3. API Externa TheMealDB (Inspiración Gastronómica del Chef) via Axios
 */
export async function getChefInspiration(client = externalHttpClient) {
  try {
    const response = await client.get(MEALDB_URL);
    const meal = response.data?.meals?.[0];
    if (!meal) {
      return { ...FALLBACK_CHEF_INSPIRATION };
    }
    return {
      id: meal.idMeal,
      title: meal.strMeal,
      category: meal.strCategory || 'Especialidad',
      area: meal.strArea || 'Internacional',
      thumbnail: meal.strMealThumb || FALLBACK_CHEF_INSPIRATION.thumbnail,
      pairing: 'Maridaje recomendado por barra: Pisco Sour Quebranta (4 oz).',
      source: 'TheMealDB API (Axios)',
      latencyMs: response.durationMs ?? null
    };
  } catch {
    return { ...FALLBACK_CHEF_INSPIRATION };
  }
}
