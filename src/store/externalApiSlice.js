import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { dateKey } from '../reservations.mjs';
import {
  getPeruHolidays,
  buildFallbackPeruHolidays,
  findHolidayByDate,
  getUpcomingHolidays
} from '../services/externalApi.js';
import { selectSelectedDate } from './reservationsSlice.js';

const currentYear = Number(dateKey().slice(0, 4));

/**
 * Thunk asíncrono con Axios + Cancelación (`signal` de Redux Toolkit -> AbortController)
 * Si el usuario cambia de año o dispara una nueva sincronización antes de que responda,
 * el thunk anterior puede abortarse limpiamente cancelando la petición Axios en curso.
 */
export const loadPeruHolidays = createAsyncThunk(
  'externalApi/loadPeruHolidays',
  async (arg = {}, { signal }) => {
    const year = typeof arg === 'number' ? arg : Number(arg?.year) || currentYear;
    const client = typeof arg === 'object' ? arg?.client : undefined;
    return await getPeruHolidays(year, { client, signal });
  }
);

const initialState = {
  year: currentYear,
  holidaysByYear: {
    [currentYear]: buildFallbackPeruHolidays(currentYear)
  },
  source: 'Calendario local (respaldo)',
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  retries: 0,
  latencyMs: null,
  lastFetchedAt: null
};

const externalApiSlice = createSlice({
  name: 'externalApi',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadPeruHolidays.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadPeruHolidays.fulfilled, (state, action) => {
        const { year, holidays, source, retries, latencyMs } = action.payload;
        state.year = year;
        state.holidaysByYear[year] = holidays;
        state.source = source;
        state.retries = retries || 0;
        state.latencyMs = latencyMs ?? null;
        state.status = 'succeeded';
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(loadPeruHolidays.rejected, (state, action) => {
        // Ignorar rechazos provocados por cancelación intencional (AbortController)
        if (action.meta?.aborted || action.error?.code === 'ERR_CANCELED') {
          return;
        }
        state.status = 'failed';
      });
  }
});

// ========================================================
// SELECTORES MEMOIZADOS DE FERIADOS (Reselect)
// ========================================================
export const selectExternalApiState = (state) => state.externalApi;
export const selectHolidaysByYear = (state) => state.externalApi.holidaysByYear;
export const selectActiveHolidayYear = (state) => state.externalApi.year;
export const selectHolidaysSource = (state) => state.externalApi.source;
export const selectHolidaysStatus = (state) => state.externalApi.status;

export const selectAllLoadedHolidays = createSelector(
  [selectHolidaysByYear],
  (byYear) => Object.values(byYear).flat().sort((a, b) => a.date.localeCompare(b.date))
);

export const selectHolidayForSelectedDate = createSelector(
  [selectAllLoadedHolidays, selectSelectedDate],
  (holidays, selectedDate) => findHolidayByDate(holidays, selectedDate)
);

export const selectUpcomingPeruHolidays = createSelector(
  [selectAllLoadedHolidays],
  (holidays) => getUpcomingHolidays(holidays, dateKey(), 3)
);

export default externalApiSlice.reducer;
