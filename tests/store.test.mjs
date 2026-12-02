import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppStore } from '../src/store/index.js';
import {
  setReservationsLocal,
  setBlockedTablesLocal,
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
  loadPeruHolidays,
  selectHolidaysSource,
  selectHolidayForSelectedDate
} from '../src/store/externalApiSlice.js';
import {
  addOrder,
  updateOrderStatus,
  saveCustomer,
  toggleCustomerVip,
  updateRestaurantSettings,
  resetRestaurantSettings,
  selectOrderStats,
  selectUnifiedCustomers,
  selectCustomerStats,
  selectRestaurantSettings
} from '../src/store/operationsSlice.js';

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

  // Bloquear Mesa 4 (4 asientos) reduce mesas libres y capacidad operativa en vivo
  store.dispatch(setBlockedTablesLocal([{ table: 4, reason: 'Mantenimiento' }]));
  const floorBlocked = selectFloorCapacityMetrics(store.getState());
  assert.equal(floorBlocked.blockedCount, 1);
  assert.equal(floorBlocked.freeCount, 4);
  assert.equal(floorBlocked.totalSeats, 22);
  const reportBlocked = selectReportTurnoMetrics(store.getState());
  assert.equal(reportBlocked.blockedTables, 1);
  assert.equal(reportBlocked.totalCap, 22);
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
  assert.equal(initialStats.total, 18);
  assert.equal(initialStats.availableCount, 17);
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
      image: './images/platos/tacu-tacu.jpg',
      orders: 0
    })
  );
  assert.equal(selectMenuStats(store.getState()).total, 19);

  // Filtros combinados
  store.dispatch(setAdminCategoryFilter('criollos'));
  store.dispatch(setAdminStatusFilter('disponible'));
  store.dispatch(setAdminSearch('mariscos'));
  const filtered = selectFilteredAdminProducts(store.getState());
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].name, 'Tacu tacu con mariscos');
});

test('Redux externalApiSlice integra thunk loadPeruHolidays (Axios) y detecta feriados en el calendario', async () => {
  const store = createAppStore();
  const mockAxios = {
    async get() {
      return {
        durationMs: 32,
        config: { __retryCount: 0 },
        data: [
          { date: '2027-07-28', localName: 'Fiestas Patrias', name: 'Independence Day' },
          { date: '2027-12-25', localName: 'Navidad', name: 'Christmas Day' }
        ]
      };
    }
  };

  await store.dispatch(loadPeruHolidays({ year: 2027, client: mockAxios }));
  store.dispatch(setSelectedDate('2027-07-28'));

  const state = store.getState();
  assert.equal(selectHolidaysSource(state), 'Nager.Date API (Axios)');
  assert.equal(selectHolidayForSelectedDate(state)?.localName, 'Fiestas Patrias');

  // Fecha normal no es feriado
  store.dispatch(setSelectedDate('2027-07-15'));
  assert.equal(selectHolidayForSelectedDate(store.getState()), null);
});

test('Redux operationsSlice gestiona Pedidos, CRM Clientes sincronizado con Reservas y Configuración', () => {
  const store = createAppStore();

  // 1. Pedidos: crear comanda y avanzar estado
  const initialOrders = selectOrderStats(store.getState());
  store.dispatch(
    addOrder({
      table: 3,
      zone: 'Salón',
      customerName: 'Cliente Nuevo',
      items: [{ productId: 1, name: 'Lomo saltado', price: 48, qty: 2 }]
    })
  );
  assert.equal(selectOrderStats(store.getState()).total, initialOrders.total + 1);
  const newestId = store.getState().operations.orders[0].id;
  store.dispatch(updateOrderStatus({ id: newestId, status: 'pagado' }));
  assert.equal(store.getState().operations.orders[0].status, 'pagado');

  // 2. Clientes CRM: fusiona automáticamente reservas reales + alta manual + VIP
  store.dispatch(setReservationsLocal(sampleRows));
  const unified = selectUnifiedCustomers(store.getState());
  assert.ok(unified.some((c) => c.name === 'Carlos Ruiz'));
  store.dispatch(
    saveCustomer({
      name: 'Mariana Torres',
      phone: '955 444 333',
      email: 'mariana@test.pe',
      preferredZone: 'Terraza',
      vip: false
    })
  );
  const mariana = selectUnifiedCustomers(store.getState()).find((c) => c.name === 'Mariana Torres');
  assert.ok(mariana);
  store.dispatch(toggleCustomerVip(mariana.id));
  assert.equal(
    selectUnifiedCustomers(store.getState()).find((c) => c.id === mariana.id)?.vip,
    true
  );
  assert.ok(selectCustomerStats(store.getState()).vipCount >= 4);

  // 3. Configuración: actualizar depósito, estado abierto/cerrado y restaurar
  store.dispatch(updateRestaurantSettings({ depositAmount: 70, isOpen: false, toleranceMinutes: 20 }));
  const updatedCfg = selectRestaurantSettings(store.getState());
  assert.equal(updatedCfg.depositAmount, 70);
  assert.equal(updatedCfg.isOpen, false);
  assert.equal(updatedCfg.toleranceMinutes, 20);

  store.dispatch(resetRestaurantSettings());
  assert.equal(selectRestaurantSettings(store.getState()).depositAmount, 50);
  assert.equal(selectRestaurantSettings(store.getState()).isOpen, true);
});
