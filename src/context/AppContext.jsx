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
import { useDispatch } from 'react-redux';
import { setEditingProduct } from '../store/menuSlice.js';
import { verifyAdminCredentials, changeAdminPassword } from '../services/adminAuth.js';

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
 */
const AuthContext = createContext(null);

/**
 * Contexto 2: Gestión de modales del flujo de reserva y pago
 */
const ModalContext = createContext(null);

/**
 * Contexto 3: Navegación global y notificaciones toast (evita prop drilling)
 */
const UIContext = createContext(null);

export function AppProvider({ children }) {
  const dispatch = useDispatch();

  // Sesión administrativa (SSR-safe)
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
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [paymentDraft, setPaymentDraft] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [editingRes, setEditingRes] = useState(null);

  // Notificación global
  const [notice, setNotice] = useState('');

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
        setCancelModalOpen(false);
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
    if (verifyAdminCredentials(user, pass)) {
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

  const changePassword = useCallback((payload) => {
    const result = changeAdminPassword(payload);
    if (result.ok) {
      setNotice('Contraseña administrativa actualizada correctamente.');
    }
    return result;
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

  const openCancelModal = useCallback(() => {
    setCancelModalOpen(true);
  }, []);

  const closeCancelModal = useCallback(() => {
    setCancelModalOpen(false);
  }, []);

  const authValue = useMemo(
    () => ({
      isAdmin,
      loginModalOpen,
      setLoginModalOpen,
      login,
      logout,
      changePassword
    }),
    [isAdmin, loginModalOpen, login, logout, changePassword]
  );

  const modalValue = useMemo(
    () => ({
      bookingOpen,
      cancelModalOpen,
      editingRes,
      paymentDraft,
      ticket,
      setTicket,
      openNewBooking,
      openEditBooking,
      openBookingForTable,
      closeBooking,
      openCancelModal,
      closeCancelModal,
      proceedToPayment,
      backToBooking,
      closePayment
    }),
    [
      bookingOpen,
      cancelModalOpen,
      editingRes,
      paymentDraft,
      ticket,
      openNewBooking,
      openEditBooking,
      openBookingForTable,
      closeBooking,
      openCancelModal,
      closeCancelModal,
      proceedToPayment,
      backToBooking,
      closePayment
    ]
  );

  const uiValue = useMemo(
    () => ({
      view,
      setView,
      publicPage,
      setPublicPage,
      adminTab,
      setAdminTab,
      notice,
      showNotice,
      clearNotice
    }),
    [view, publicPage, adminTab, notice, showNotice, clearNotice]
  );

  return (
    <AuthContext.Provider value={authValue}>
      <ModalContext.Provider value={modalValue}>
        <UIContext.Provider value={uiValue}>{children}</UIContext.Provider>
      </ModalContext.Provider>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe utilizarse dentro de <AppProvider>');
  return ctx;
}

export function useModals() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('useModals debe utilizarse dentro de <AppProvider>');
  return ctx;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI debe utilizarse dentro de <AppProvider>');
  return ctx;
}
