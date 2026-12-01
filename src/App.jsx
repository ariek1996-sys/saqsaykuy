'use client';
import React, { useEffect, useCallback, lazy, Suspense } from 'react';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store } from './store/index.js';
import {
  fetchReservations,
  saveReservation,
  selectAllReservations,
  selectSelectedDate
} from './store/reservationsSlice.js';
import { loadExternalServices } from './store/externalApiSlice.js';
import { AppProvider, useAuth, useUI, useCurrency } from './context/AppContext.jsx';
import { prettyDate, DEPOSIT_AMOUNT_PEN } from './data/constants.js';
import PublicNavbar from './components/public/PublicNavbar.jsx';
import HomePage from './components/public/HomePage.jsx';
import PublicFooter from './components/public/PublicFooter.jsx';
import AdminLoginModal from './components/modals/AdminLoginModal.jsx';
import ReservationModal from './components/modals/ReservationModal.jsx';

// ========================================================
// CODE SPLITTING CON React.lazy + Suspense (OPTIMIZACIÓN)
// Carga bajo demanda el panel administrativo, la carta y los modales pesados
// ========================================================
const MenuPage = lazy(() => import('./components/public/MenuPage.jsx'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout.jsx'));
const PaymentCheckoutModal = lazy(() => import('./components/modals/PaymentCheckoutModal.jsx'));
const TicketModal = lazy(() => import('./components/modals/TicketModal.jsx'));

function LoadingFallback({ label = 'Cargando módulo…' }) {
  return (
    <div className="lazy-loading-shell" role="status" aria-live="polite">
      <span className="lazy-spinner" />
      <span>{label}</span>
    </div>
  );
}

function SaqsaykuyShell() {
  const dispatch = useDispatch();
  const rows = useSelector(selectAllReservations);
  const date = useSelector(selectSelectedDate);

  const { isAdmin, loginModalOpen, setLoginModalOpen, login } = useAuth();
  const { formatPrice } = useCurrency();
  const {
    view,
    publicPage,
    bookingOpen,
    editingRes,
    paymentDraft,
    ticket,
    setTicket,
    closeBooking,
    proceedToPayment,
    backToBooking,
    closePayment,
    notice,
    showNotice,
    clearNotice
  } = useUI();

  // 1. Consumo de APIs externas vía Axios + Redux Toolkit al montar la app
  useEffect(() => {
    dispatch(loadExternalServices());
  }, [dispatch]);

  // 2. Sincronización de agenda interna vía Fetch + Redux Toolkit (sondeo 5s + foco)
  useEffect(() => {
    let active = true;
    const sync = () => {
      if (active) dispatch(fetchReservations());
    };
    sync();
    const interval = setInterval(sync, 5000);
    window.addEventListener('focus', sync);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus', sync);
    };
  }, [dispatch]);

  // Guardar reserva tras pago o asignación directa de administrador
  const commitReservation = useCallback(
    async (draft, paymentInfo = null) => {
      const action = await dispatch(saveReservation(draft));
      if (!saveReservation.fulfilled.match(action)) {
        throw new Error(action.payload || 'No se pudo guardar la reserva.');
      }
      const saved = action.payload;
      closeBooking();
      closePayment();
      showNotice(
        `Reserva confirmada · Mesa ${saved.table} para el ${prettyDate(saved.date)} a las ${saved.time} hs.`
      );
      setTicket({
        ...saved,
        payment: paymentInfo || {
          method: 'Asignación Directa Admin',
          status: 'Confirmado',
          amount: formatPrice(DEPOSIT_AMOUNT_PEN)
        }
      });
    },
    [dispatch, closeBooking, closePayment, showNotice, setTicket, formatPrice]
  );

  return (
    <div className="saqsaykuy-app">
      {view === 'web' ? (
        <div className="public-restaurant-layout">
          <PublicNavbar />

          {notice && (
            <div className="notice-strip">
              <div className="container notice-flex">
                <span>✓ {notice}</span>
                <button type="button" onClick={clearNotice}>
                  ✕
                </button>
              </div>
            </div>
          )}

          <main id="main-content">
            {publicPage === 'inicio' ? (
              <HomePage />
            ) : (
              <Suspense fallback={<LoadingFallback label="Cargando la carta de Saqsaykuy…" />}>
                <MenuPage />
              </Suspense>
            )}
          </main>

          <PublicFooter />
        </div>
      ) : (
        <Suspense fallback={<LoadingFallback label="Cargando Panel de Administración…" />}>
          <AdminLayout />
        </Suspense>
      )}

      {/* MODALES DEL SISTEMA */}
      {loginModalOpen && (
        <AdminLoginModal onLogin={login} onClose={() => setLoginModalOpen(false)} />
      )}

      {bookingOpen && (
        <ReservationModal
          date={date}
          rows={rows}
          initial={editingRes}
          isAdmin={isAdmin}
          onProceedToPayment={proceedToPayment}
          onDirectAdminSave={(draft) => commitReservation(draft)}
          onClose={closeBooking}
        />
      )}

      {paymentDraft && (
        <Suspense fallback={<LoadingFallback label="Preparando pasarela de pago…" />}>
          <PaymentCheckoutModal
            draft={paymentDraft}
            onPaymentSuccess={(payInfo) => commitReservation(paymentDraft, payInfo)}
            onBack={backToBooking}
            onClose={closePayment}
          />
        </Suspense>
      )}

      {ticket && (
        <Suspense fallback={<LoadingFallback label="Generando ticket digital…" />}>
          <TicketModal reservation={ticket} onClose={() => setTicket(null)} />
        </Suspense>
      )}
    </div>
  );
}

/**
 * Raíz de la Aplicación:
 * Combina Redux Toolkit (<Provider store={store}>) para estado de dominio y APIs
 * junto a Context API (<AppProvider>) para sesión, moneda, navegación y modales.
 */
export default function App() {
  return (
    <Provider store={store}>
      <AppProvider>
        <SaqsaykuyShell />
      </AppProvider>
    </Provider>
  );
}
