import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getBarrancoWeather,
  getPenExchangeRate,
  getChefInspiration,
  FALLBACK_WEATHER,
  FALLBACK_EXCHANGE_RATE,
  FALLBACK_CHEF_INSPIRATION
} from '../services/externalApi.js';

/**
 * Thunk asíncrono (Axios): consulta en paralelo las 3 APIs externas
 * - Open-Meteo (clima en Barranco, Lima)
 * - Open ExchangeRate (tipo de cambio PEN -> USD)
 * - TheMealDB (sugerencia culinaria)
 */
export const loadExternalServices = createAsyncThunk(
  'externalApi/loadAll',
  async (customClient) => {
    const [weather, exchange, chefInspiration] = await Promise.all([
      getBarrancoWeather(customClient),
      getPenExchangeRate(customClient),
      getChefInspiration(customClient)
    ]);
    return { weather, exchange, chefInspiration };
  }
);

const initialState = {
  weather: FALLBACK_WEATHER,
  exchange: FALLBACK_EXCHANGE_RATE,
  chefInspiration: FALLBACK_CHEF_INSPIRATION,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  lastFetchedAt: null
};

const externalApiSlice = createSlice({
  name: 'externalApi',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadExternalServices.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadExternalServices.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.weather = action.payload.weather;
        state.exchange = action.payload.exchange;
        state.chefInspiration = action.payload.chefInspiration;
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(loadExternalServices.rejected, (state) => {
        state.status = 'failed';
      });
  }
});

export const selectWeather = (state) => state.externalApi.weather;
export const selectExchangeRate = (state) => state.externalApi.exchange;
export const selectChefInspiration = (state) => state.externalApi.chefInspiration;
export const selectExternalApiStatus = (state) => state.externalApi.status;

export default externalApiSlice.reducer;
