import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppStore } from '../src/store/index.js';
import {
  setReservationsLocal,
  setSelectedDate,
  setReservationQuery,
  setStatusFilter,
  setTableTime,
  setReportTurno,
  selectActiveReservationsByDate,
  selectFilteredReservations,
  selectFloorCapacityMetrics,
  selectReportTurnoMetrics
} from '../src/store/reservationsSlice.js';
import {
  saveProduct,
  toggleProductStatus,
  setAdminCategoryFilter,
  setAdminStatusFilter,
  setAdminSearch,
  selectMenuStats,
  selectFilteredAdminProducts
} from '../src/store/menuSlice.js';
import {
  loadExternalServices,
  selectWeather,
  selectExchangeRate,
  selectChefInspiration
} from '../src/store/externalApiSlice.js';

const sampleRows = [
  {
    id: 'res-1',
    name: 'Valeria Mendoza',
    phone: '987654321',
    date: '2030-06-15',
    time: '20:00',
    duration: 90,
    guests: 4,
    table: 3,
    notes: 'Cumpleaños',
    status: 'confirmed',
    version: 1
  },
  {
    id: 'res-2',
    name: 'Carlos Ruiz',
    phone: '999111222',
    date: '2030-06-15',
    time: '20:30',
    duration: 60,
    guests: 2,
    table: 1,
    notes: '',
    status: 'confirmed',
    version: 1
  },
  {
    id: 'res-3',
    name: 'Ana Cancelada',
    phone: '911222333',
    date: '2030-06-15',
    time: '19:00',
    duration: 90,
    guests: 2,
    table: 2,
    notes: '',
    status: 'cancelled',
    version: 2
  }
];

test('Redux reservationsSlice filtra agenda, busca por cliente y calcula aforo en vivo', () => {
  const store = createAppStore();
  store.dispatch(setSelectedDate('2030-06-15'));
  store.dispatch(setReservationsLocal(sampleRows));
  store.dispatch(setTableTime('20:00'));

  const state = store.getState();
  assert.equal(selectActiveReservationsByDate(state).length, 2);
  assert.equal(selectFilteredReservations(state).length, 2);

  // Filtro de historial completo incluye canceladas
  store.dispatch(setStatusFilter('all'));
  assert.equal(selectFilteredReservations(store.getState()).length, 3);

  // Búsqueda por nombre o mesa
  store.dispatch(setReservationQuery('valeria'));
  const found = selectFilteredReservations(store.getState());
  assert.equal(found.length, 1);
  assert.equal(found[0].id, 'res-1');

  // Métricas del plano de mesas a las 20:00 (Mesa 3 ocupada, Mesa 1 próxima a las 20:30)
  const floor = selectFloorCapacityMetrics(store.getState());
  assert.equal(floor.occCount, 1);
  assert.equal(floor.upcCount, 1);
  assert.equal(floor.freeCount, 5);

  // Métricas del Reporte 2 por turno
  store.dispatch(setReportTurno('20:00'));
  const report = selectReportTurnoMetrics(store.getState());
  assert.equal(report.occupiedTables, 1);
  assert.equal(report.upcomingTables, 1);
  assert.equal(report.comensales, 4);
});

test('Optimización con Reselect mantiene estabilidad referencial ante cambios no relacionados', () => {
  const store = createAppStore();
  store.dispatch(setSelectedDate('2030-06-15'));
  store.dispatch(setReservationsLocal(sampleRows));

  const firstRef = selectFilteredReservations(store.getState());
  const firstMetrics = selectFloorCapacityMetrics(store.getState());

  // Despachar acción en otro slice (menuSlice) NO debe recalcular selectores de reservas
  store.dispatch(toggleProductStatus(1));

  const secondRef = selectFilteredReservations(store.getState());
  const secondMetrics = selectFloorCapacityMetrics(store.getState());

  assert.strictEqual(firstRef, secondRef);
  assert.strictEqual(firstMetrics, secondMetrics);
});

test('Redux menuSlice permite crear, editar, alternar stock y filtrar productos', () => {
  const store = createAppStore();
  const initialStats = selectMenuStats(store.getState());
  assert.equal(initialStats.total, 9);
  assert.equal(initialStats.outOfStockCount, 1);

  // Alternar disponibilidad de Picarones (id 8 -> pasa a disponible)
  store.dispatch(toggleProductStatus(8));
  assert.equal(selectMenuStats(store.getState()).outOfStockCount, 0);

  // Agregar un nuevo producto a la carta
  store.dispatch(
    saveProduct({
      id: 999,
      name: 'Tacu tacu con mariscos',
      category: 'Platos criollos',
      price: 54,
      status: 'disponible',
      badge: 'Especial',
      desc: 'Frijol canario crocante con salsa de mariscos al ají amarillo.',
      image: 'https://example.com/tacu.jpg',
      orders: 0
    })
  );
  assert.equal(selectMenuStats(store.getState()).total, 10);

  // Filtros combinados
  store.dispatch(setAdminCategoryFilter('criollos'));
  store.dispatch(setAdminStatusFilter('disponible'));
  store.dispatch(setAdminSearch('tacu'));
  const filtered = selectFilteredAdminProducts(store.getState());
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].name, 'Tacu tacu con mariscos');
});

test('Redux externalApiSlice integra thunk asíncrono con cliente Axios mockeado', async () => {
  const store = createAppStore();
  const mockAxios = {
    async get(url) {
      if (url.includes('open-meteo')) {
        return {
          durationMs: 42,
          data: {
            current: {
              temperature_2m: 23.4,
              relative_humidity_2m: 70,
              weather_code: 0,
              wind_speed_10m: 9.2,
              time: '2030-06-15T14:00'
            }
          }
        };
      }
      if (url.includes('open.er-api.com')) {
        return {
          durationMs: 35,
          data: {
            rates: { USD: 0.2667 },
            time_last_update_utc: 'Sat, 15 Jun 2030 00:00:00 +0000'
          }
        };
      }
      return {
        durationMs: 50,
        data: {
          meals: [
            {
              idMeal: '53000',
              strMeal: 'Ceviche Limeño',
              strCategory: 'Seafood',
              strArea: 'Peruvian',
              strMealThumb: 'https://example.com/ceviche.jpg'
            }
          ]
        }
      };
    }
  };

  await store.dispatch(loadExternalServices(mockAxios));
  const state = store.getState();

  assert.equal(selectWeather(state).temperature, 23);
  assert.equal(selectWeather(state).terraceIdeal, true);
  assert.equal(selectExchangeRate(state).penPerUsd, 3.75);
  assert.equal(selectChefInspiration(state).title, 'Ceviche Limeño');
});
