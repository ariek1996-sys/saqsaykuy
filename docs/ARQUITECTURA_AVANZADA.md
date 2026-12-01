# Arquitectura Avanzada React · Restaurante Saqsaykuy

Documento técnico de implementación de los temas de gestión avanzada del estado, integración de APIs externas, optimización de rendimiento, despliegue y pruebas automatizadas en **Saqsaykuy**.

---

## 1. Context API y Manejo Avanzado de Props y Contextos
- **Archivo:** `src/context/AppContext.jsx`
- **Estrategia de separación de contextos:** Para evitar re-renders innecesarios en el árbol de componentes, el estado transversal se dividió en **3 contextos especializados** con valores memoizados (`useMemo`) y acciones estables (`useCallback`):
  1. `AuthContext` (`useAuth`): sesión administrativa segura en SSR con `useSyncExternalStore`, `login` y `logout`.
  2. `CurrencyContext` (`useCurrency`): preferencia global de moneda (`PEN` / `USD`) conectada en tiempo real a la tasa de cambio obtenida vía Axios en Redux, exponiendo `formatPrice(amountPen)`.
  3. `UIContext` (`useUI`): navegación global (`web` / `admin`, `inicio` / `carta`, pestañas del backoffice), apertura de modales y notificaciones toast.
- **Composición avanzada de props (Slots + Children):** `src/components/ui/ModalShell.jsx` encapsula accesibilidad (`role="dialog"`, `aria-modal`), backdrop y ranuras (`eyebrow`, `title`, `subtitle`, `children`, `footer`) reutilizadas por `ReservationModal`, `PaymentCheckoutModal` y `TicketModal`.

---

## 2. Redux Toolkit en el Manejo del Estado Global
- **Archivos:** `src/store/index.js`, `src/store/reservationsSlice.js`, `src/store/menuSlice.js`, `src/store/externalApiSlice.js`
- **Arquitectura de slices:**
  - **`reservationsSlice`:** gestiona la agenda compartida, filtros de búsqueda/zona/turno y thunks asíncronos (`fetchReservations`, `saveReservation`, `cancelReservation`) contra `/api/reservations`.
  - **`menuSlice`:** gestiona el catálogo de platos, creación/edición en tiempo real, cambio de disponibilidad (`disponible` / `agotado`) y filtros del portal público y administrativo.
  - **`externalApiSlice`:** gestiona de forma asíncrona (`loadExternalServices`) los datos en vivo de clima, tipo de cambio y recomendación gastronómica.
- **Selectores memoizados (`createSelector` / Reselect):** `selectActiveReservationsByDate`, `selectFilteredReservations`, `selectFloorCapacityMetrics`, `selectReportTurnoMetrics`, `selectMenuStats` y `selectFilteredAdminProducts` garantizan estabilidad referencial y evitan recálculos redundantes.

---

## 3. Componentes Modulares y Reutilizables
La aplicación fue descompuesta en módulos cohesivos:
- **Primitivos reutilizables (`src/components/ui/`):** `ModalShell`, `StatusBadge`, `KpiCard`, `DishCard` (reutilizado con `variant="showcase"` en Inicio y `variant="menu"` en La Carta) y `LiveApiBar` (modo compacto en barra superior y expandido en Backoffice).
- **Sitio Público (`src/components/public/`):** `PublicNavbar`, `HomePage`, `MenuPage`, `PublicFooter`.
- **Panel Administrativo (`src/components/admin/`):** `AdminLayout`, `AdminResumenTab`, `AdminCartaTab`, `AdminReservasTab`, `AdminReportesTab`, `InteractiveCalendar`, `TableCard`, `ReservationList`.
- **Modales (`src/components/modals/`):** `AdminLoginModal`, `ReservationModal`, `PaymentCheckoutModal`, `TicketModal`.

---

## 4. Consumo de APIs Externas · Fetch y Axios
- **Fetch API nativa (`src/services/reservationsApi.js`):** cliente HTTP interno para `/api/reservations` con soporte `AbortController` (timeout de 8s), `cache: 'no-store'` y tipado de errores HTTP (`409 Conflicto`, `400`, `503`).
- **Axios (`src/services/externalApi.js`):** instancia dedicada `externalHttpClient` con timeout de 6s e **interceptores de petición y respuesta** (medición de latencia y normalización de errores) para consumir 3 APIs públicas HTTPS con respaldo (*fallback*) ante desconexión:
  1. **Open-Meteo API:** clima en tiempo real en Barranco, Lima (`-12.146, -77.021`) para recomendar automáticamente la *Terraza al Aire Libre* o el *Salón Principal*.
  2. **Open ExchangeRate API (`open.er-api.com`):** tipo de cambio `PEN → USD` para convertir dinámicamente precios de la carta y el depósito de garantía.
  3. **TheMealDB API:** inspiración culinaria y maridaje sugerido del chef.

---

## 5. Técnicas de Optimización de Rendimiento y Despliegue (Unidad 07)
- **Code Splitting (`React.lazy` + `Suspense`):** en `src/App.jsx`, `AdminLayout`, `MenuPage`, `PaymentCheckoutModal` y `TicketModal` se cargan bajo demanda para reducir el bundle inicial del visitante.
- **Memoización de componentes (`React.memo`):** aplicada a `DishCard`, `KpiCard`, `StatusBadge`, `LiveApiBar`, `TableCard`, `InteractiveCalendar` y `ReservationList`.
- **Estabilidad de funciones y valores:** `useCallback`, `useMemo` y selectores `createSelector` de Redux Toolkit.
- **Debouncing (`src/hooks/useDebounce.js`):** retrasa el filtrado en los buscadores de carta y reservas (200 ms) para evitar trabajo innecesario por pulsación.
- **Carga diferida de imágenes:** atributos `loading="lazy"` y `decoding="async"` en fotografías secundarias.
- **Despliegue en Render:** configurado con `render.yaml`, `.node-version` (Node `22.13.0`), `pnpm build` (Vinext + Vite 8) y persistencia SQLite nativa (`node:sqlite`).

---

## 6. Pruebas y Mantenimiento (Unidad 08)
Suite completa ejecutable con `pnpm test` (`node --test tests/*.test.mjs`):
- `tests/reservations.test.mjs`: reglas de negocio, zona horaria de Perú y solapamientos.
- `tests/database.test.mjs`: triggers SQL anti-overbooking, bloqueo optimista por versión y restricciones `CHECK`.
- `tests/store.test.mjs`: pruebas de Redux Toolkit (slices, thunks asíncronos con Axios mockeado y estabilidad referencial de selectores Reselect).
- `tests/services.test.mjs`: pruebas de Fetch API (éxito, 409, error de red, timeout con `AbortController`), Axios con fallback offline y conversión de moneda.
