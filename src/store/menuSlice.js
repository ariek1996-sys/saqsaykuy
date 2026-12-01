import { createSlice, createSelector } from '@reduxjs/toolkit';
import { INITIAL_PRODUCTS } from '../data/constants.js';

const initialState = {
  products: INITIAL_PRODUCTS,
  cartaActiveFilter: 'todos', // 'todos' | 'criollos' | 'bebidas' | 'postres' (sitio público)
  adminCategoryFilter: 'todos', // 'todos' | 'criollos' | 'bebidas' | 'postres' (backoffice)
  adminStatusFilter: 'todos', // 'todos' | 'disponible' | 'agotado'
  adminSearch: '',
  editingProduct: null
};

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    setCartaActiveFilter(state, action) {
      state.cartaActiveFilter = action.payload;
    },
    setAdminCategoryFilter(state, action) {
      state.adminCategoryFilter = action.payload;
    },
    setAdminStatusFilter(state, action) {
      state.adminStatusFilter = action.payload;
    },
    setAdminSearch(state, action) {
      state.adminSearch = action.payload;
    },
    setEditingProduct(state, action) {
      state.editingProduct = action.payload;
    },
    saveProduct(state, action) {
      const updated = action.payload;
      const idx = state.products.findIndex((p) => p.id === updated.id);
      if (idx >= 0) {
        state.products[idx] = updated;
      } else {
        state.products.unshift(updated);
      }
      state.editingProduct = null;
    },
    toggleProductStatus(state, action) {
      const id = action.payload;
      const item = state.products.find((p) => p.id === id);
      if (item) {
        item.status = item.status === 'disponible' ? 'agotado' : 'disponible';
      }
    }
  }
});

export const {
  setCartaActiveFilter,
  setAdminCategoryFilter,
  setAdminStatusFilter,
  setAdminSearch,
  setEditingProduct,
  saveProduct,
  toggleProductStatus
} = menuSlice.actions;

// ========================================================
// SELECTORES MEMOIZADOS DEL MENÚ (Reselect)
// ========================================================
export const selectMenuState = (state) => state.menu;
export const selectAllProducts = (state) => state.menu.products;
export const selectAdminCategoryFilter = (state) => state.menu.adminCategoryFilter;
export const selectAdminStatusFilter = (state) => state.menu.adminStatusFilter;
export const selectAdminSearch = (state) => state.menu.adminSearch;

export const selectMenuStats = createSelector([selectAllProducts], (products) => {
  const availableCount = products.filter((p) => p.status === 'disponible').length;
  const outOfStockCount = products.filter((p) => p.status === 'agotado').length;
  return {
    total: products.length,
    availableCount,
    outOfStockCount,
    criollosCount: products.filter((p) => p.category === 'Platos criollos').length,
    bebidasCount: products.filter((p) => p.category === 'Bebidas').length,
    postresCount: products.filter((p) => p.category === 'Postres').length
  };
});

export const selectFilteredAdminProducts = createSelector(
  [selectAllProducts, selectAdminCategoryFilter, selectAdminStatusFilter, selectAdminSearch],
  (products, category, status, search) => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'todos') {
        if (category === 'criollos' && p.category !== 'Platos criollos') return false;
        if (category === 'bebidas' && p.category !== 'Bebidas') return false;
        if (category === 'postres' && p.category !== 'Postres') return false;
      }
      if (status !== 'todos' && p.status !== status) return false;
      if (q) {
        return p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
      }
      return true;
    });
  }
);

export default menuSlice.reducer;
