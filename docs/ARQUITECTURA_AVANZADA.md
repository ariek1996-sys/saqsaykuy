# Arquitectura Avanzada React · Restaurante Saqsaykuy

Documento técnico de implementación de los temas de gestión avanzada del estado, integración de APIs externas, optimización de rendimiento, despliegue y pruebas automatizadas en **Saqsaykuy**.

---

## 1. Context API y Manejo Avanzado de Props y Contextos
- **Archivo:** `src/context/AppContext.jsx`
- **Estrategia de separación de contextos:** Para evitar re-renders innecesarios en el árbol de componentes, el estado transversal se dividió en **3 contextos especializados** con valores memoizados (`useMemo`) y acciones estables (`useCallback`):
  1. `AuthContext` (`useAuth`): sesión administrativa segura en SSR con `useSyncExternalStore`, `login` y `logout`.
  2. `ModalContext` (`useModals`): flujo de apertura/cierre y traspaso de datos entre `ReservationModal`, `PaymentCheckoutModal` y `TicketModal`.
  3. `UIContext` (`useUI`): navegación global (`web` / `admin`, `inicio` / `carta`, pestañas del backoffice) y notificaciones toast.
- **Composición avanzada de props (Slots + Children):** `src/components/ui/ModalShell.jsx` encapsula accesibilidad (`role="dialog"`, `aria-modal`), backdrop y ranuras (`eyebrow`, `title`, `subtitle`, `children`, `footer`).

---

## 2. Redux Toolkit en el Manejo del Estado Global
- **Archivos:** `src/store/index.js`, `src/store/reservationsSlice.js`, `src/store/menuSlice.js`, `src/store/externalApiSlice.js`
- **Arquitectura de slices:**
  - **`reservationsSlice`:** gestiona la agenda compartida, filtros de búsqueda/zona/turno y thunks asíncronos (`fetchReservations`, `saveReservation`, `cancelReservation`) contra `/api/reservations` (o `./api/reservations.php` en XAMPP).
  - **`menuSlice`:** gestiona el catálogo de platos, creación/edición en tiempo real, cambio de disponibilidad (`disponible` / `agotado`) y filtros del portal público y administrativo.
  - **`externalApiSlice`:** gestiona de forma asíncrona (`loadPeruHolidays`) los feriados nacionales del Perú por año, conectando el `signal` de Redux Toolkit al `AbortController` de Axios.
- **Selectores memoizados (`createSelector` / Reselect):** `selectActiveReservationsByDate`, `selectFilteredReservations`, `selectFloorCapacityMetrics`, `selectReportTurnoMetrics`, `selectMenuStats`, `selectFilteredAdminProducts`, `selectHolidayForSelectedDate` y `selectUpcomingPeruHolidays`.

---

## 3. Componentes Modulares y Reutilizables
- **Primitivos reutilizables (`src/components/ui/`):** `ModalShell`, `StatusBadge`, `KpiCard`, `DishCard` y `HolidayNoticeCard`.
- **Sitio Público (`src/components/public/`):** `PublicNavbar`, `HomePage`, `MenuPage`, `PublicFooter`.
- **Panel Administrativo (`src/components/admin/`):** `AdminLayout`, `AdminResumenTab`, `AdminCartaTab`, `AdminReservasTab`, `AdminReportesTab`, `InteractiveCalendar`, `TableCard`, `ReservationList`.
- **Modales (`src/components/modals/`):** `AdminLoginModal`, `ReservationModal`, `PaymentCheckoutModal`, `TicketModal`.

---

## 4. Consumo de APIs Externas · Fetch y Axios
- **Fetch API nativa (`src/services/reservationsApi.js`):** cliente HTTP interno para `/api/reservations` (Render/Node) y `./api/reservations.php` (XAMPP Apache + MySQL) con `AbortController` (timeout de 8s) y manejo tipado de errores HTTP (`409`, `400`, `503`).
- **Axios (`src/services/externalApi.js`):** instancia dedicada `holidaysHttpClient` (`baseURL: https://date.nager.at/api/v3`, `timeout: 6000`) que implementa:
  1. **Detección de Feriados del Perú (`GET /PublicHolidays/{year}/PE`):** alerta automáticamente *"Día Feriado · Alta Demanda"* en `InteractiveCalendar`, `ReservationModal` y `HolidayNoticeCard` (Resumen Admin).
  2. **Cancelación de peticiones (`AbortController` / `signal`):** si el usuario cambia de año o resincroniza antes de que responda la API, la petición Axios anterior se cancela inmediatamente sin producir *race conditions*.
  3. **Reintentos automáticos (*Retry* con backoff):** el interceptor de respuesta reintenta hasta 2 veces ante fallos transitorios de red o HTTP `5xx` (omitiendo peticiones canceladas), con respaldo local del calendario peruano si no hay conexión.

---

## 5. Técnicas de Optimización de Rendimiento y Despliegue (Unidad 07)
- **Code Splitting (`React.lazy` + `Suspense`):** `AdminLayout`, `MenuPage`, `PaymentCheckoutModal` y `TicketModal` se cargan bajo demanda.
- **Memoización (`React.memo` + `useMemo` + `useCallback` + Reselect):** aplicada en componentes y selectores derivados.
- **Debouncing (`src/hooks/useDebounce.js`):** optimiza los buscadores de carta y reservas (200 ms).
- **Despliegue dual:** listo tanto para **Render** (`render.yaml`, Node 22, SQLite) como para **XAMPP (Apache + PHP 8 + MySQL)** vía `pnpm build:xampp` y `pnpm deploy:xampp`.

---

## 6. Pruebas y Mantenimiento (Unidad 08)
Suite completa ejecutable con `pnpm test` (`node --test tests/*.test.mjs`):
- `tests/reservations.test.mjs`: reglas de negocio, zona horaria de Perú y solapamientos.
- `tests/database.test.mjs`: triggers SQL anti-overbooking, bloqueo optimista por versión y restricciones `CHECK`.
- `tests/store.test.mjs`: Redux Toolkit (slices, thunk `loadPeruHolidays`, selector `selectHolidayForSelectedDate` y estabilidad referencial de Reselect).
- `tests/services.test.mjs`: Fetch API (éxito, 409, red, timeout) y Axios (`getPeruHolidays`, reintento automático tras 503, cancelación con `AbortController` sin reintentos y respaldo offline).
