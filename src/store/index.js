import { configureStore } from '@reduxjs/toolkit';
import reservationsReducer from './reservationsSlice.js';
import menuReducer from './menuSlice.js';
import externalApiReducer from './externalApiSlice.js';
import operationsReducer from './operationsSlice.js';

/**
 * Factory del Store Global de Redux Toolkit.
 * Permite crear instancias aisladas tanto para la aplicación como para pruebas unitarias.
 */
export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      reservations: reservationsReducer,
      menu: menuReducer,
      externalApi: externalApiReducer,
      operations: operationsReducer
    },
    preloadedState
  });
}

export const store = createAppStore();
