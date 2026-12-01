import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { TABLES, dateKey, getTableStatus } from '../reservations.mjs';
import { reservationsApi } from '../services/reservationsApi.js';

/**
 * Thunk asíncrono (Fetch API): obtiene la agenda compartida de reservas
 */
export const fetchReservations = createAsyncThunk(
  'reservations/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await reservationsApi.list();
      return data.rows || [];
    } catch (err) {
      return rejectWithValue(err.message || 'No se pudo cargar la agenda.');
    }
  }
);

/**
 * Thunk asíncrono (Fetch API): crea o actualiza una reserva y sincroniza la agenda
 */
export const saveReservation = createAsyncThunk(
  'reservations/save',
  async (draft, { dispatch, rejectWithValue }) => {
    try {
      const res = draft.id
        ? await reservationsApi.update(draft)
        : await reservationsApi.create(draft);
      await dispatch(fetchReservations());
      return res.row;
    } catch (err) {
      return rejectWithValue(err.message || 'No se pudo guardar la reserva.');
    }
  }
);

/**
 * Thunk asíncrono (Fetch API): cancela una reserva y libera la mesa
 */
export const cancelReservation = createAsyncThunk(
  'reservations/cancel',
  async (reservation, { dispatch, rejectWithValue }) => {
    try {
      const res = await reservationsApi.cancel({
        id: reservation.id,
        version: reservation.version
      });
      await dispatch(fetchReservations());
      return res.row;
    } catch (err) {
      return rejectWithValue(err.message || 'No se pudo cancelar la reserva.');
    }
  }
);

const initialState = {
  items: [],
  selectedDate: dateKey(),
  query: '',
  statusFilter: 'confirmed', // 'confirmed' | 'all'
  tableTime: '20:00',
  tableZone: 'all', // 'all' | 'salón' | 'terraza' | 'privado'
  floorViewMode: 'zones', // 'zones' | 'grid'
  reportPeriod: 'semana', // 'hoy' | 'semana' | 'mes'
  reportTurno: '13:00',
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  lastSyncedAt: null
};

const reservationsSlice = createSlice({
  name: 'reservations',
  initialState,
  reducers: {
    setSelectedDate(state, action) {
      state.selectedDate = action.payload;
    },
    setReservationQuery(state, action) {
      state.query = action.payload;
    },
    setStatusFilter(state, action) {
      state.statusFilter = action.payload;
    },
    setTableTime(state, action) {
      state.tableTime = action.payload;
    },
    setTableZone(state, action) {
      state.tableZone = action.payload;
    },
    setFloorViewMode(state, action) {
      state.floorViewMode = action.payload;
    },
    setReportPeriod(state, action) {
      state.reportPeriod = action.payload;
    },
    setReportTurno(state, action) {
      state.reportTurno = action.payload;
    },
    setReservationsLocal(state, action) {
      state.items = action.payload;
      state.lastSyncedAt = new Date().toISOString();
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReservations.pending, (state) => {
        if (state.status === 'idle') state.status = 'loading';
      })
      .addCase(fetchReservations.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
        state.lastSyncedAt = new Date().toISOString();
      })
      .addCase(fetchReservations.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Error de sincronización';
      })
      .addCase(saveReservation.fulfilled, (state, action) => {
        if (action.payload?.date) {
          state.selectedDate = action.payload.date;
        }
        state.error = null;
      });
  }
});

export const {
  setSelectedDate,
  setReservationQuery,
  setStatusFilter,
  setTableTime,
  setTableZone,
  setFloorViewMode,
  setReportPeriod,
  setReportTurno,
  setReservationsLocal
} = reservationsSlice.actions;

// ========================================================
// SELECTORES MEMOIZADOS CON RESELECT (createSelector)
// Evitan recálculos costosos cuando el estado no relevante cambia
// ========================================================
export const selectReservationsState = (state) => state.reservations;
export const selectAllReservations = (state) => state.reservations.items;
export const selectSelectedDate = (state) => state.reservations.selectedDate;
export const selectStatusFilter = (state) => state.reservations.statusFilter;
export const selectReservationQuery = (state) => state.reservations.query;
export const selectTableTime = (state) => state.reservations.tableTime;
export const selectReportTurno = (state) => state.reservations.reportTurno;

export const selectActiveReservationsByDate = createSelector(
  [selectAllReservations, selectSelectedDate],
  (items, date) => items.filter((r) => r.date === date && r.status === 'confirmed')
);

export const selectFilteredReservations = createSelector(
  [selectAllReservations, selectSelectedDate, selectStatusFilter, selectReservationQuery],
  (items, date, statusFilter, query) => {
    const q = query.trim().toLowerCase();
    return items
      .filter((r) => r.date === date)
      .filter((r) => statusFilter === 'all' || r.status === statusFilter)
      .filter((r) => {
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q) ||
          `mesa ${r.table}`.includes(q)
        );
      })
      .sort((a, b) => a.time.localeCompare(b.time));
  }
);

export const selectFloorCapacityMetrics = createSelector(
  [selectAllReservations, selectSelectedDate, selectTableTime],
  (items, date, tableTime) => {
    const occTables = TABLES.filter(
      (t) => getTableStatus(items, t.id, date, tableTime).status === 'occupied'
    );
    const upcTables = TABLES.filter(
      (t) => getTableStatus(items, t.id, date, tableTime).status === 'upcoming'
    );
    const freeCount = TABLES.length - occTables.length;
    const occSeats = occTables.reduce((acc, t) => acc + t.seats, 0);
    const totalSeats = TABLES.reduce((acc, t) => acc + t.seats, 0);
    const pct = totalSeats > 0 ? Math.round((occSeats / totalSeats) * 100) : 0;

    return {
      occCount: occTables.length,
      upcCount: upcTables.length,
      freeCount,
      occSeats,
      totalSeats,
      pct
    };
  }
);

export const selectReportTurnoMetrics = createSelector(
  [selectAllReservations, selectSelectedDate, selectReportTurno],
  (items, date, reportTurno) => {
    let occupiedTables = 0;
    let upcomingTables = 0;
    let comensales = 0;
    const totalCap = TABLES.reduce((acc, t) => acc + t.seats, 0);

    for (const table of TABLES) {
      const st = getTableStatus(items, table.id, date, reportTurno);
      if (st.status === 'occupied') {
        occupiedTables += 1;
        comensales += st.reservation?.guests || 2;
      } else if (st.status === 'upcoming') {
        upcomingTables += 1;
      }
    }

    const freeTables = TABLES.length - occupiedTables;
    const pct = totalCap > 0 ? Math.min(100, Math.round((comensales / totalCap) * 100)) : 0;

    return {
      occupiedTables,
      upcomingTables,
      freeTables,
      comensales,
      totalCap,
      pct
    };
  }
);

export default reservationsSlice.reducer;
