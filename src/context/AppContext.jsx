'use client';
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useSyncExternalStore
} from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { formatCurrency } from '../data/constants.js';
import { selectExchangeRate } from '../store/externalApiSlice.js';
import { setEditingProduct } from '../store/menuSlice.js';

// Suscriptor SSR seguro para evitar discrepancias de hidratación con sessionStorage
const emptySubscribe = () => () => {};
const getAdminServerSnapshot = () => false;
function getAdminClientSnapshot() {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem('saqsaykuy_admin') === 'true';
  } catch {
    return false;
  }
}

/**
 * Contexto 1: Autenticación y sesión administrativa
 * Separar contextos evita re-renders en componentes que solo consumen preferencias de UI o moneda.
 */
const AuthContext = createContext(null);

/**
 * Contexto 2: Preferencia global de moneda (PEN / USD) conectada al tipo de cambio en vivo (Axios + Redux)
 */
const CurrencyContext = createContext(null);

/**
 * Contexto 3: Navegación, modales y notificaciones globales (evita prop drilling)
 */
const UIContext = createContext(null);

export function AppProvider({ children }) {
  const dispatch = useDispatch();
  const exchange = useSelector(selectExchangeRate);

  // Estado de sesión administrativa (SSR-safe)
  const isAdminStored = useSyncExternalStore(
    emptySubscribe,
    getAdminClientSnapshot,
    getAdminServerSnapshot
  );
  const [isAdminManual, setIsAdminManual] = useState(false);
  const isAdmin = isAdminStored || isAdminManual;

  // Navegación global
  const [view, setView] = useState('web'); // 'web' | 'admin'
  const [publicPage, setPublicPage] = useState('inicio'); // 'inicio' | 'carta'
  const [adminTab, setAdminTab] = useState('resumen'); // 'resumen' | 'carta' | 'reservas' | 'reportes'

  // Modales globales
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [paymentDraft, setPaymentDraft] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [editingRes, setEditingRes] = useState(null);

  // Notificación global y moneda
  const [notice, setNotice] = useState('');
  const [currency, setCurrency] = useState('PEN'); // 'PEN' | 'USD'

  // Título dinámico de pestaña
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title =
        view === 'admin'
          ? 'Saqsaykuy · Panel de Administración'
          : 'Saqsaykuy · Reservas';
    }
  }, [view]);

  // Cierre global de modales con tecla Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setBookingOpen(false);
        setPaymentDraft(null);
        setTicket(null);
        setEditingRes(null);
        setLoginModalOpen(false);
        dispatch(setEditingProduct(null));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dispatch]);

  const showNotice = useCallback((msg) => {
    setNotice(msg);
  }, []);

  const clearNotice = useCallback(() => {
    setNotice('');
  }, []);

  const login = useCallback((user, pass) => {
    if (user === 'admin' && pass === 'admin123') {
      setIsAdminManual(true);
      try {
        sessionStorage.setItem('saqsaykuy_admin', 'true');
      } catch {}
      setLoginModalOpen(false);
      setView('admin');
      setAdminTab('resumen');
      setNotice('Sesión iniciada. Buen día, Admin.');
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsAdminManual(false);
    try {
      sessionStorage.removeItem('saqsaykuy_admin');
    } catch {}
    setView('web');
    setNotice('Sesión cerrada correctamente.');
  }, []);

  const openNewBooking = useCallback(() => {
    setEditingRes(null);
    setBookingOpen(true);
  }, []);

  const openEditBooking = useCallback((reservation) => {
    setEditingRes(reservation);
    setBookingOpen(true);
  }, []);

  const openBookingForTable = useCallback((tableId, time, seats) => {
    setEditingRes({ table: tableId, time, guests: seats });
    setBookingOpen(true);
  }, []);

  const closeBooking = useCallback(() => {
    setBookingOpen(false);
    setEditingRes(null);
  }, []);

  const proceedToPayment = useCallback((draft) => {
    setBookingOpen(false);
    setPaymentDraft(draft);
  }, []);

  const backToBooking = useCallback(() => {
    setBookingOpen(true);
    setPaymentDraft(null);
  }, []);

  const closePayment = useCallback(() => {
    setPaymentDraft(null);
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrency((prev) => (prev === 'PEN' ? 'USD' : 'PEN'));
  }, []);

  const formatPrice = useCallback(
    (amountPen) => formatCurrency(amountPen, currency, exchange.usdRate),
    [currency, exchange.usdRate]
  );

  // Valores memoizados para evitar re-renders innecesarios en consumidores
  const authValue = useMemo(
    () => ({
      isAdmin,
      loginModalOpen,
      setLoginModalOpen,
      login,
      logout
    }),
    [isAdmin, loginModalOpen, login, logout]
  );

  const currencyValue = useMemo(
    () => ({
      currency,
      setCurrency,
      toggleCurrency,
      usdRate: exchange.usdRate,
      penPerUsd: exchange.penPerUsd,
      exchangeSource: exchange.source,
      formatPrice
    }),
    [currency, toggleCurrency, exchange.usdRate, exchange.penPerUsd, exchange.source, formatPrice]
  );

  const uiValue = useMemo(
    () => ({
      view,
      setView,
      publicPage,
      setPublicPage,
      adminTab,
      setAdminTab,
      bookingOpen,
      editingRes,
      paymentDraft,
      ticket,
      setTicket,
      openNewBooking,
      openEditBooking,
      openBookingForTable,
      closeBooking,
      proceedToPayment,
      backToBooking,
      closePayment,
      notice,
      showNotice,
      clearNotice
    }),
    [
      view,
      publicPage,
      adminTab,
      bookingOpen,
      editingRes,
      paymentDraft,
      ticket,
      openNewBooking,
      openEditBooking,
      openBookingForTable,
      closeBooking,
      proceedToPayment,
      backToBooking,
      closePayment,
      notice,
      showNotice,
      clearNotice
    ]
  );

  return (
    <AuthContext.Provider value={authValue}>
      <CurrencyContext.Provider value={currencyValue}>
        <UIContext.Provider value={uiValue}>{children}</UIContext.Provider>
      </CurrencyContext.Provider>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe utilizarse dentro de <AppProvider>');
  return ctx;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency debe utilizarse dentro de <AppProvider>');
  return ctx;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI debe utilizarse dentro de <AppProvider>');
  return ctx;
}
