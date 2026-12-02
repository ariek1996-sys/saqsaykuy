import { createSlice, createSelector } from '@reduxjs/toolkit';
import { selectAllReservations } from './reservationsSlice.js';

const SETTINGS_STORAGE_KEY = 'saqsaykuy_restaurant_settings_v1';

export const DEFAULT_RESTAURANT_SETTINGS = {
  name: 'Saqsaykuy',
  tagline: 'Cocina Peruana con Alma',
  address: 'Av. El Polo 405, Santiago de Surco · Lima, Perú',
  phone: '+51 (01) 437-8890',
  yapeNumber: '987 654 321',
  isOpen: true,
  lunchHours: '12:00 a 16:30 hs',
  dinnerHours: '19:00 a 23:00 hs',
  depositAmount: 50,
  toleranceMinutes: 15,
  defaultDuration: 90,
  acceptYape: true,
  acceptCard: true,
  acceptCash: true,
  allowClientCancel: true,
  holidayAlertsEnabled: true,
  peakHourAlertsEnabled: true,
  updatedAt: null
};

export const INITIAL_ORDERS = [
  {
    id: 'PED-104',
    table: 3,
    zone: 'Salón',
    customerName: 'Valeria Mendoza',
    status: 'preparando', // 'pendiente' | 'preparando' | 'listo' | 'entregado' | 'pagado' | 'anulado'
    createdAt: '19:42',
    paymentMethod: 'Yape / Plin',
    notes: 'Lomo saltado término medio, sin ají aparte.',
    items: [
      { productId: 1, name: 'Lomo saltado', price: 48, qty: 2 },
      { productId: 4, name: 'Pisco sour', price: 29, qty: 2 }
    ]
  },
  {
    id: 'PED-105',
    table: 5,
    zone: 'Salón',
    customerName: 'Lucía Fernández',
    status: 'pendiente',
    createdAt: '19:55',
    paymentMethod: 'Tarjeta',
    notes: 'Mesa familiar · servir entradas primero.',
    items: [
      { productId: 2, name: 'Ají de gallina', price: 36, qty: 3 },
      { productId: 3, name: 'Causa limeña', price: 29, qty: 2 },
      { productId: 5, name: 'Chicha morada', price: 12, qty: 4 }
    ]
  },
  {
    id: 'PED-106',
    table: 2,
    zone: 'Terraza',
    customerName: 'Carlos Rodríguez',
    status: 'listo',
    createdAt: '19:28',
    paymentMethod: 'Yape / Plin',
    notes: 'Postres al final con canela extra.',
    items: [
      { productId: 1, name: 'Lomo saltado', price: 48, qty: 1 },
      { productId: 7, name: 'Suspiro a la limeña', price: 18, qty: 2 }
    ]
  },
  {
    id: 'PED-107',
    table: 4,
    zone: 'Terraza',
    customerName: 'Andrés Quispe',
    status: 'entregado',
    createdAt: '13:18',
    paymentMethod: 'Efectivo',
    notes: 'Almuerzo ejecutivo.',
    items: [
      { productId: 3, name: 'Causa limeña', price: 29, qty: 2 },
      { productId: 6, name: 'Refresco de maracuyá', price: 12, qty: 2 }
    ]
  },
  {
    id: 'PED-108',
    table: 6,
    zone: 'Privado',
    customerName: 'Sofía Paredes',
    status: 'pagado',
    createdAt: '13:45',
    paymentMethod: 'Tarjeta',
    notes: 'Celebración corporativa · boleta electrónica.',
    items: [
      { productId: 1, name: 'Lomo saltado', price: 48, qty: 4 },
      { productId: 4, name: 'Pisco sour', price: 29, qty: 4 },
      { productId: 9, name: 'Mazamorra morada', price: 14, qty: 2 }
    ]
  }
];

export const INITIAL_CUSTOMERS = [
  {
    id: 'cli-1',
    name: 'Valeria Mendoza',
    phone: '987 654 321',
    email: 'valeria.mendoza@gmail.com',
    vip: true,
    preferredZone: 'Salón',
    visits: 6,
    totalSpent: 940,
    lastVisit: '2026-11-28',
    allergies: 'Ninguna',
    notes: 'Prefiere mesa junto a la ventana. Celebra aniversario en diciembre.'
  },
  {
    id: 'cli-2',
    name: 'Carlos Rodríguez',
    phone: '999 888 777',
    email: 'c.rodriguez@outlook.com',
    vip: true,
    preferredZone: 'Terraza',
    visits: 5,
    totalSpent: 685,
    lastVisit: '2026-11-25',
    allergies: 'Sin maní',
    notes: 'Cliente frecuente de fin de semana. Le gusta el Pisco Sour clásico.'
  },
  {
    id: 'cli-3',
    name: 'Lucía Fernández',
    phone: '945 312 890',
    email: 'lucia.fernandez@empresa.pe',
    vip: false,
    preferredZone: 'Salón',
    visits: 3,
    totalSpent: 520,
    lastVisit: '2026-11-20',
    allergies: 'Alergia a mariscos',
    notes: 'Suele reservar cenas familiares de 6 personas.'
  },
  {
    id: 'cli-4',
    name: 'Sofía Paredes',
    phone: '976 543 210',
    email: 'sparedes@corporativo.pe',
    vip: true,
    preferredZone: 'Privado',
    visits: 4,
    totalSpent: 1280,
    lastVisit: '2026-11-18',
    allergies: 'Ninguna',
    notes: 'Almuerzos y cenas corporativas en Salón Privado Cava.'
  },
  {
    id: 'cli-5',
    name: 'Andrés Quispe',
    phone: '912 456 789',
    email: 'andres.quispe@gmail.com',
    vip: false,
    preferredZone: 'Terraza',
    visits: 2,
    totalSpent: 215,
    lastVisit: '2026-11-14',
    allergies: 'Ninguna',
    notes: 'Almuerzos ejecutivos entre semana.'
  }
];

function loadSavedSettings() {
  if (typeof window === 'undefined') return DEFAULT_RESTAURANT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_RESTAURANT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_RESTAURANT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_RESTAURANT_SETTINGS;
  }
}

function persistSettings(settings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {}
}

function normalizePhoneKey(phone) {
  return String(phone || '').replace(/\D+/g, '');
}

export function calcOrderTotal(order) {
  if (!order || !Array.isArray(order.items)) return 0;
  return order.items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
}

const initialState = {
  orders: INITIAL_ORDERS,
  orderStatusFilter: 'todos', // 'todos' | 'pendiente' | 'preparando' | 'listo' | 'entregado' | 'pagado' | 'anulado'
  orderSearch: '',
  customers: INITIAL_CUSTOMERS,
  customerFilter: 'todos', // 'todos' | 'vip' | 'frecuentes' | 'activos'
  customerSearch: '',
  selectedCustomerId: null,
  settings: loadSavedSettings()
};

const operationsSlice = createSlice({
  name: 'operations',
  initialState,
  reducers: {
    // PEDIDOS
    setOrderStatusFilter(state, action) {
      state.orderStatusFilter = action.payload;
    },
    setOrderSearch(state, action) {
      state.orderSearch = action.payload;
    },
    addOrder(state, action) {
      const payload = action.payload;
      const nextNum =
        state.orders.reduce((max, o) => {
          const n = Number(String(o.id).replace(/\D+/g, '')) || 100;
          return Math.max(max, n);
        }, 100) + 1;
      state.orders.unshift({
        id: `PED-${nextNum}`,
        status: 'pendiente',
        createdAt: new Date().toLocaleTimeString('es-PE', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }),
        paymentMethod: payload.paymentMethod || 'Yape / Plin',
        notes: payload.notes || '',
        table: Number(payload.table) || 1,
        zone: payload.zone || 'Salón',
        customerName: String(payload.customerName || 'Comensal en salón').trim(),
        items: Array.isArray(payload.items) ? payload.items : []
      });
    },
    updateOrderStatus(state, action) {
      const { id, status } = action.payload;
      const order = state.orders.find((o) => o.id === id);
      if (order) {
        order.status = status;
      }
    },

    // CLIENTES
    setCustomerFilter(state, action) {
      state.customerFilter = action.payload;
    },
    setCustomerSearch(state, action) {
      state.customerSearch = action.payload;
    },
    setSelectedCustomerId(state, action) {
      state.selectedCustomerId = action.payload;
    },
    saveCustomer(state, action) {
      const payload = action.payload;
      const phoneKey = normalizePhoneKey(payload.phone);
      const idx = state.customers.findIndex(
        (c) =>
          c.id === payload.id ||
          (phoneKey && normalizePhoneKey(c.phone) === phoneKey)
      );
      if (idx >= 0) {
        state.customers[idx] = { ...state.customers[idx], ...payload };
      } else {
        state.customers.unshift({
          id: payload.id || `cli-${Date.now()}`,
          name: String(payload.name || '').trim(),
          phone: String(payload.phone || '').trim(),
          email: String(payload.email || '').trim(),
          vip: Boolean(payload.vip),
          preferredZone: payload.preferredZone || 'Salón',
          visits: Number(payload.visits) || 1,
          totalSpent: Number(payload.totalSpent) || 0,
          lastVisit: payload.lastVisit || new Date().toISOString().slice(0, 10),
          allergies: String(payload.allergies || 'Ninguna').trim(),
          notes: String(payload.notes || '').trim()
        });
      }
    },
    toggleCustomerVip(state, action) {
      const { id, fallbackCustomer } =
        typeof action.payload === 'string'
          ? { id: action.payload, fallbackCustomer: null }
          : action.payload;
      const existing = state.customers.find((c) => c.id === id);
      if (existing) {
        existing.vip = !existing.vip;
      } else if (fallbackCustomer) {
        state.customers.unshift({
          ...fallbackCustomer,
          vip: true
        });
      }
    },

    // CONFIGURACIÓN DEL RESTAURANTE
    updateRestaurantSettings(state, action) {
      state.settings = {
        ...state.settings,
        ...action.payload,
        depositAmount: Math.max(0, Number(action.payload.depositAmount ?? state.settings.depositAmount) || 0),
        toleranceMinutes: Math.max(5, Math.min(60, Number(action.payload.toleranceMinutes ?? state.settings.toleranceMinutes) || 15)),
        updatedAt: new Date().toISOString()
      };
      persistSettings(state.settings);
    },
    resetRestaurantSettings(state) {
      state.settings = {
        ...DEFAULT_RESTAURANT_SETTINGS,
        updatedAt: new Date().toISOString()
      };
      persistSettings(state.settings);
    }
  }
});

export const {
  setOrderStatusFilter,
  setOrderSearch,
  addOrder,
  updateOrderStatus,
  setCustomerFilter,
  setCustomerSearch,
  setSelectedCustomerId,
  saveCustomer,
  toggleCustomerVip,
  updateRestaurantSettings,
  resetRestaurantSettings
} = operationsSlice.actions;

// ========================================================
// SELECTORES MEMOIZADOS (Reselect)
// ========================================================
export const selectOperationsState = (state) => state.operations;
export const selectAllOrders = (state) => state.operations.orders;
export const selectOrderStatusFilter = (state) => state.operations.orderStatusFilter;
export const selectOrderSearch = (state) => state.operations.orderSearch;
export const selectStoredCustomers = (state) => state.operations.customers;
export const selectCustomerFilter = (state) => state.operations.customerFilter;
export const selectCustomerSearch = (state) => state.operations.customerSearch;
export const selectSelectedCustomerId = (state) => state.operations.selectedCustomerId;
export const selectRestaurantSettings = (state) => state.operations.settings;

export const selectOrderStats = createSelector([selectAllOrders], (orders) => {
  const activeCount = orders.filter((o) =>
    ['pendiente', 'preparando', 'listo', 'entregado'].includes(o.status)
  ).length;
  const kitchenCount = orders.filter((o) =>
    ['pendiente', 'preparando'].includes(o.status)
  ).length;
  const readyCount = orders.filter((o) => o.status === 'listo').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'anulado')
    .reduce((sum, o) => sum + calcOrderTotal(o), 0);

  return {
    total: orders.length,
    activeCount,
    kitchenCount,
    readyCount,
    totalRevenue
  };
});

export const selectFilteredOrders = createSelector(
  [selectAllOrders, selectOrderStatusFilter, selectOrderSearch],
  (orders, statusFilter, search) => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'todos' && o.status !== statusFilter) return false;
      if (!q) return true;
      const inItems = o.items.some((it) => it.name.toLowerCase().includes(q));
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        `mesa ${o.table}`.includes(q) ||
        inItems
      );
    });
  }
);

/**
 * Fusiona el directorio CRM con todas las reservas reales de la agenda compartida,
 * calculando visitas, historial de reservas y estado activo en tiempo real.
 */
export const selectUnifiedCustomers = createSelector(
  [selectStoredCustomers, selectAllReservations],
  (storedCustomers, reservations) => {
    const byKey = new Map();

    for (const c of storedCustomers) {
      const key = normalizePhoneKey(c.phone) || c.name.toLowerCase();
      byKey.set(key, {
        ...c,
        activeReservations: 0,
        cancelledReservations: 0,
        reservationHistory: []
      });
    }

    for (const r of reservations) {
      const key = normalizePhoneKey(r.phone) || String(r.name || '').toLowerCase();
      if (!key) continue;

      const zoneMap = { 1: 'Salón', 2: 'Terraza', 3: 'Salón', 4: 'Terraza', 5: 'Salón', 6: 'Privado' };
      const existing = byKey.get(key);
      if (existing) {
        existing.reservationHistory.push(r);
        if (r.status === 'confirmed') {
          existing.activeReservations += 1;
          existing.visits = Math.max(existing.visits, existing.reservationHistory.length);
          existing.totalSpent = Math.max(existing.totalSpent, existing.visits * 58 * (Number(r.guests) || 2));
        } else {
          existing.cancelledReservations += 1;
        }
        if (r.date && (!existing.lastVisit || r.date > existing.lastVisit)) {
          existing.lastVisit = r.date;
        }
      } else {
        const isConfirmed = r.status === 'confirmed';
        byKey.set(key, {
          id: `res-cli-${key}`,
          name: r.name,
          phone: r.phone,
          email: '',
          vip: false,
          preferredZone: zoneMap[Number(r.table)] || 'Salón',
          visits: isConfirmed ? 1 : 0,
          totalSpent: isConfirmed ? 58 * (Number(r.guests) || 2) : 0,
          lastVisit: r.date || '',
          allergies: 'Sin registrar',
          notes: r.notes || 'Registrado desde reserva en línea.',
          activeReservations: isConfirmed ? 1 : 0,
          cancelledReservations: isConfirmed ? 0 : 1,
          reservationHistory: [r]
        });
      }
    }

    return Array.from(byKey.values()).sort((a, b) => {
      if (a.vip !== b.vip) return a.vip ? -1 : 1;
      return b.visits - a.visits || a.name.localeCompare(b.name);
    });
  }
);

export const selectCustomerStats = createSelector([selectUnifiedCustomers], (customers) => {
  const total = customers.length;
  const vipCount = customers.filter((c) => c.vip).length;
  const frequentCount = customers.filter((c) => c.visits >= 2).length;
  const withActiveRes = customers.filter((c) => c.activeReservations > 0).length;
  const retentionPct = total > 0 ? Math.round((frequentCount / total) * 100) : 0;

  return { total, vipCount, frequentCount, withActiveRes, retentionPct };
});

export const selectFilteredCustomers = createSelector(
  [selectUnifiedCustomers, selectCustomerFilter, selectCustomerSearch],
  (customers, filter, search) => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (filter === 'vip' && !c.vip) return false;
      if (filter === 'frecuentes' && c.visits < 2) return false;
      if (filter === 'activos' && c.activeReservations === 0) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.preferredZone.toLowerCase().includes(q) ||
        c.notes.toLowerCase().includes(q)
      );
    });
  }
);

export default operationsSlice.reducer;
