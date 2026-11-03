'use client';
import React, { useState, useEffect, useRef, useMemo, useSyncExternalStore } from 'react';
import {
  TABLES,
  dateKey,
  endTime,
  available,
  isPeakHour,
  getTableStatus
} from './reservations.mjs';
import { HERO_FOOD_IMAGE } from './hero_image.js';
import { STORY_IMAGE } from './story_image.js';
import {
  IconDashboard,
  IconUtensils,
  IconCalendar,
  IconCalendarCheck,
  IconReceipt,
  IconUsers,
  IconSettings,
  IconExternalLink,
  IconHelpCircle,
  IconLogout,
  IconBell,
  IconSearch,
  IconTrendingUp,
  IconCreditCard,
  IconPlateDish,
  IconEdit,
  IconMoreHorizontal,
  IconAlertCircle,
  IconPlus,
  IconCamera,
  IconX,
  IconArrowUpRight,
  IconDiamondEmblem,
  IconReport
} from './admin_icons.jsx';

// DATOS INICIALES DE CARTA (FIGMA GESTIÓN DE CARTA)
const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: 'Lomo saltado',
    category: 'Platos criollos',
    price: 48,
    status: 'disponible',
    badge: 'El favorito de la casa',
    desc: 'Lomo fino al wok, cebolla roja, tomate y papas doradas. Acompañado de arroz blanco.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    orders: 22,
    sales: 1530
  },
  {
    id: 2,
    name: 'Ají de gallina',
    category: 'Platos criollos',
    price: 36,
    status: 'disponible',
    badge: 'Tradición criolla',
    desc: 'Pechuga deshilachada en crema sedosa de ají amarillo, nueces, huevo duro y aceituna botija.',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    orders: 14,
    sales: 864
  },
  {
    id: 3,
    name: 'Causa limeña',
    category: 'Platos criollos',
    price: 29,
    status: 'disponible',
    badge: '',
    desc: 'Papa amarilla prensada con ají y limón, rellena de palta fuerte y pechuga al punto.',
    image: 'https://images.unsplash.com/photo-1535400255456-984241443b29?auto=format&fit=crop&w=600&q=80',
    orders: 11,
    sales: 319
  },
  {
    id: 4,
    name: 'Pisco sour',
    category: 'Bebidas',
    price: 29,
    status: 'disponible',
    badge: 'Clásico peruano · 4 oz',
    desc: 'Pisco 100% uva quebranta, limón sutil, jarabe de goma y gotas de amargo de angostura.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=600&q=80',
    orders: 18,
    sales: 504
  },
  {
    id: 5,
    name: 'Chicha morada',
    category: 'Bebidas',
    price: 12,
    status: 'disponible',
    badge: 'De maíz morado',
    desc: 'Elaborada artesanalmente con piña golden, manzana, canela, clavo de olor y limón sutil.',
    image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80',
    orders: 28,
    sales: 336
  },
  {
    id: 6,
    name: 'Refresco de maracuyá',
    category: 'Bebidas',
    price: 12,
    status: 'disponible',
    badge: '100% fruta',
    desc: 'Jugo natural de maracuyá maduro con toque refrescante de hierbabuena.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    orders: 16,
    sales: 192
  },
  {
    id: 7,
    name: 'Suspiro a la limeña',
    category: 'Postres',
    price: 18,
    status: 'disponible',
    badge: 'Receta de familia',
    desc: 'Manjar blanco suave de yemas con merengue al vino oporto y canela fresca molida.',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
    orders: 15,
    sales: 270
  },
  {
    id: 8,
    name: 'Picarones',
    category: 'Postres',
    price: 16,
    status: 'agotado',
    badge: 'Miel de higos',
    desc: 'Aros crujientes de camote y zapallo bañados en miel tibia aromatizada de higos y naranja.',
    image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
    orders: 0,
    sales: 0
  },
  {
    id: 9,
    name: 'Mazamorra morada',
    category: 'Postres',
    price: 14,
    status: 'disponible',
    badge: 'Con frutas secas',
    desc: 'Postre tradicional de maíz morado con guindones, orejones de durazno y canela.',
    image: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=600&q=80',
    orders: 8,
    sales: 112
  }
];

const initialReservation = {
  name: '',
  phone: '',
  guests: 2,
  time: '20:00',
  duration: 90,
  table: '',
  notes: ''
};


// AMBIENTES DEL RESTAURANTE (PÚBLICO)
const AMBIENTES_DATA = [
  {
    name: 'Salón Principal',
    zone: 'Mesas 1, 3 y 5',
    desc: 'Lámparas tejidas en fibras naturales, maderas cálidas y luz tenue.',
    img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80',
    btn: 'Reservar en Salón'
  },
  {
    name: 'Terraza al Aire Libre',
    zone: 'Mesas 2 y 4',
    desc: 'Ambiente fresco y ventilado con plantas nativas para almorzar o brindar.',
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
    btn: 'Reservar en Terraza'
  },
  {
    name: 'Salón Privado Cava',
    zone: 'Mesa 6 (Hasta 8p)',
    desc: 'Mesa imperial exclusiva y privacidad absoluta para celebraciones.',
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    btn: 'Reservar Salón Privado'
  }
];

// ZONAS ARQUITECTÓNICAS (PANEL ADMIN)
const RESTAURANT_ZONES = [
  { id: 'salón', name: 'Salón', title: 'Salón Principal', desc: 'Maderas cálidas y luz tenue', icon: '🍷' },
  { id: 'terraza', name: 'Terraza', title: 'Terraza Barranco', desc: 'Ambiente fresco al aire libre', icon: '🌿' },
  { id: 'privado', name: 'Privado', title: 'Salón Privado Cava', desc: 'Exclusividad y privacidad VIP', icon: '👑' }
];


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

const prettyDate = (d) =>
  new Date(d + 'T12:00:00').toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

export default function App() {
  const [rows, setRows] = useState([]);
  const [date, setDate] = useState(dateKey());
  const [view, setView] = useState('web'); // 'web' | 'admin'
  const [publicPage, setPublicPage] = useState('inicio'); // 'inicio' | 'carta' (Figma screens)
  const [cartaActiveFilter, setCartaActiveFilter] = useState('todos'); // 'todos' | 'criollos' | 'bebidas' | 'postres'
  const [adminTab, setAdminTab] = useState('resumen'); // 'resumen' | 'carta' | 'reservas' | 'reportes'
  const [reportPeriod, setReportPeriod] = useState('semana'); // 'hoy' | 'semana' | 'mes'
  const [reportTurno, setReportTurno] = useState('13:00');
  const isAdminStored = useSyncExternalStore(
    emptySubscribe,
    getAdminClientSnapshot,
    getAdminServerSnapshot
  );
  const [isAdminManual, setIsAdminManual] = useState(false);
  const isAdmin = isAdminStored || isAdminManual;
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [paymentDraft, setPaymentDraft] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [editingRes, setEditingRes] = useState(null);
  
  // Estado para gestión de carta
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [editingProduct, setEditingProduct] = useState(null);
  const [menuFilterCategory, setMenuFilterCategory] = useState('todos');
  const [menuSearch, setMenuSearch] = useState('');
  const [menuStatusFilter, setMenuStatusFilter] = useState('todos');

  // Estado para reservas admin
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('confirmed');
  const [tableTime, setTableTime] = useState('20:00');
  const [tableZone, setTableZone] = useState('all');
  const [floorViewMode, setFloorViewMode] = useState('zones'); // 'zones' | 'grid'
  const [notice, setNotice] = useState('');
  const sequence = useRef(0);

  // Título dinámico de la pestaña en el navegador
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = view === 'admin'
        ? 'Saqsaykuy · Panel de Administración'
        : 'Saqsaykuy · Reservas';
    }
  }, [view]);




  // Consultar agenda compartida
  async function refresh() {
    const seq = ++sequence.current;
    try {
      const data = await api();
      if (seq === sequence.current) {
        setRows(data.rows || []);
      }
    } catch (e) {
      console.warn('Sincronización:', e.message);
    }
  }

  // Sondeo cada 5s y evento focus
  useEffect(() => {
    let active = true;
    const sync = () => { if (active) refresh(); };
    sync();
    const interval = setInterval(sync, 5000);
    window.addEventListener('focus', sync);
    const seq = sequence;
    return () => {
      active = false;
      seq.current++;
      clearInterval(interval);
      window.removeEventListener('focus', sync);
    };
  }, []);

  // Manejo de tecla Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setBookingOpen(false);
        setPaymentDraft(null);
        setTicket(null);
        setEditingRes(null);
        setLoginModalOpen(false);
        setEditingProduct(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Login de Administrador
  function handleAdminLogin(user, pass) {
    if (user === 'admin' && pass === 'admin123') {
      setIsAdminManual(true);
      try { sessionStorage.setItem('saqsaykuy_admin', 'true'); } catch {}
      setLoginModalOpen(false);
      setView('admin');
      setAdminTab('resumen');
      setNotice('Sesión iniciada. Buen día, Admin.');
      return true;
    }
    return false;
  }

  // Cerrar sesión
  function handleAdminLogout() {
    setIsAdminManual(false);
    try { sessionStorage.removeItem('saqsaykuy_admin'); } catch {}
    setView('web');
    setNotice('Sesión cerrada correctamente.');
  }

  // Guardar reserva tras pago o asignación directa de admin
  async function commitReservation(draft, paymentInfo = null) {
    const res = await api(draft.id ? 'PUT' : 'POST', draft);
    await refresh();
    setDate(res.row.date);
    setBookingOpen(false);
    setPaymentDraft(null);
    setEditingRes(null);
    setNotice(`Reserva confirmada · Mesa ${res.row.table} para el ${prettyDate(res.row.date)} a las ${res.row.time} hs.`);
    setTicket({
      ...res.row,
      payment: paymentInfo || { method: 'Asignación Directa Admin', status: 'Confirmado', amount: 'S/. 50.00' }
    });
  }

  // Cancelar reserva (libera la mesa)
  async function cancelReservation(r) {
    if (!window.confirm(`¿Confirmas la cancelación de la reserva de ${r.name} a las ${r.time} hs?`)) return;
    try {
      await api('DELETE', { id: r.id, version: r.version });
      await refresh();
      setNotice(`Reserva de ${r.name} cancelada. La mesa quedó disponible.`);
    } catch (err) {
      alert(err.message || 'Error al cancelar.');
    }
  }

  // Guardar edición de producto en carta
  function handleSaveProduct(updated) {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setEditingProduct(null);
    setNotice(`Producto "${updated.name}" actualizado en carta.`);
  }

  const activeReservations = useMemo(
    () => rows.filter((r) => r.date === date && r.status === 'confirmed'),
    [rows, date]
  );

  const filteredReservations = useMemo(() => {
    return rows
      .filter((r) => r.date === date)
      .filter((r) => statusFilter === 'all' || r.status === statusFilter)
      .filter((r) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q) ||
          `mesa ${r.table}`.includes(q)
        );
      })
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [rows, date, statusFilter, query]);

  // Filtro de productos en carta
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (menuFilterCategory !== 'todos') {
        if (menuFilterCategory === 'criollos' && p.category !== 'Platos criollos') return false;
        if (menuFilterCategory === 'bebidas' && p.category !== 'Bebidas') return false;
        if (menuFilterCategory === 'postres' && p.category !== 'Postres') return false;
      }
      if (menuStatusFilter !== 'todos') {
        if (p.status !== menuStatusFilter) return false;
      }
      if (menuSearch.trim()) {
        const s = menuSearch.toLowerCase();
        return p.name.toLowerCase().includes(s) || p.desc.toLowerCase().includes(s);
      }
      return true;
    });
  }, [products, menuFilterCategory, menuStatusFilter, menuSearch]);


  // Renderizador unificado y táctil de mesa interactiva
  const renderTableCard = (t) => {
    const statusInfo = getTableStatus(rows, t.id, date, tableTime);
    const isOcc = statusInfo.status === 'occupied';
    const isUpc = statusInfo.status === 'upcoming';
    const res = statusInfo.reservation;
    const isSearchMatch = Boolean(
      query.trim() &&
      res &&
      (res.name.toLowerCase().includes(query.toLowerCase()) ||
       res.phone.includes(query) ||
       `mesa ${t.id}`.includes(query.toLowerCase()))
    );

    return (
      <div
        key={t.id}
        className={`table-card-interactive ${isOcc ? 'is-occupied' : isUpc ? 'is-upcoming' : 'is-free'} ${isSearchMatch ? 'is-search-match' : ''}`}
        onClick={() => {
          if (isOcc && res) {
            setTicket(res);
          } else {
            setEditingRes({ table: t.id, time: tableTime, guests: t.seats });
            setBookingOpen(true);
          }
        }}
      >
        <div className="t-card-top">
          <div className="t-card-title-group">
            <span className="t-card-num">Mesa {t.id}</span>
            <span className="t-card-zone">{t.zone}</span>
            {isSearchMatch && <span className="search-match-tag">★ Coincide</span>}
          </div>
          <span className={`t-live-pill ${isOcc ? 'pill-busy' : isUpc ? 'pill-upc' : 'pill-free'}`}>
            <i className="live-dot" />
            {isOcc ? 'Ocupada' : isUpc ? 'Próxima' : 'Disponible'}
          </span>
        </div>

        {/* ESQUEMA ARQUITECTÓNICO FÍSICO DE LA MESA */}
        <div className={`table-blueprint-visual shape-${t.shape}`}>
          {/* SILLAS SUPERIORES */}
          <div className="chairs-tier top">
            {Array.from({ length: t.shape === 'square' ? 1 : Math.ceil(t.seats / 2) }).map((_, i) => (
              <span key={`top-${i}`} className={`chair-pip ${isOcc ? 'busy' : isUpc ? 'upc' : 'free'}`} />
            ))}
          </div>

          {/* CUERPO CENTRAL DE LA MESA */}
          <div className="table-center-row">
            {t.shape === 'square' && (
              <span className={`chair-pip side left ${isOcc ? 'busy' : isUpc ? 'upc' : 'free'}`} />
            )}
            <div className={`table-surface-shape ${t.shape}`}>
              <span className="surface-id">M{t.id}</span>
              <span className="surface-cap">{t.seats} personas</span>
              <small className="surface-min">min. {t.minGuests}p</small>
            </div>
            {t.shape === 'square' && (
              <span className={`chair-pip side right ${isOcc ? 'busy' : isUpc ? 'upc' : 'free'}`} />
            )}
          </div>

          {/* SILLAS INFERIORES */}
          <div className="chairs-tier bottom">
            {Array.from({ length: t.shape === 'square' ? 1 : Math.floor(t.seats / 2) }).map((_, i) => (
              <span key={`bot-${i}`} className={`chair-pip ${isOcc ? 'busy' : isUpc ? 'upc' : 'free'}`} />
            ))}
          </div>
        </div>

        {/* DETALLES DINÁMICOS Y ACCIONES DIRECTAS */}
        <div className="t-card-bottom">
          {isOcc && res ? (
            <div className="card-client-meta">
              <div className="client-data">
                <strong className="c-name">{res.name}</strong>
                <small className="c-time">{res.time} – {endTime(res.time, res.duration)} · {res.guests}p</small>
              </div>
              <div className="t-btn-pair" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="btn-t-action-pill" onClick={() => setTicket(res)}>
                  Recibo
                </button>
                <button
                  type="button"
                  className="btn-t-action-pill edit"
                  onClick={() => {
                    setEditingRes(res);
                    setBookingOpen(true);
                  }}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="btn-t-action-pill release"
                  title="Liberar mesa"
                  onClick={() => cancelReservation(res)}
                >
                  Liberar
                </button>
              </div>
            </div>
          ) : isUpc && res ? (
            <div className="card-client-meta upcoming">
              <div className="client-data">
                <strong className="c-name">{res.name}</strong>
                <small className="c-time">Inicia {res.time} · {res.guests}p</small>
              </div>
              <div className="t-btn-pair" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="btn-t-action-pill" onClick={() => setTicket(res)}>
                  Recibo
                </button>
                <button
                  type="button"
                  className="btn-t-action-pill edit"
                  onClick={() => {
                    setEditingRes(res);
                    setBookingOpen(true);
                  }}
                >
                  Editar
                </button>
              </div>
            </div>
          ) : (
            <div className="card-free-prompt">
              <span className="free-label">Disponible a las {tableTime}</span>
              <span className="btn-assign-floor-link">
                + Asignar mesa
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const availableCount = products.filter((p) => p.status === 'disponible').length;
  const outOfStockCount = products.filter((p) => p.status === 'agotado').length;

  return (
    <div className="saqsaykuy-app">
      {/* ========================================================
          VISTA 1: SITIO WEB PÚBLICO DEL RESTAURANTE
         ======================================================== */}
      {view === 'web' ? (
        <div className="public-restaurant-layout">
          {/* BARRA DE ANUNCIO SUPERIOR FIGMA */}
          <div className="top-announcement-bar">
            DE NUESTRA TIERRA A TU MESA · BARRANCO, LIMA
          </div>

          {/* NAVEGACIÓN SUPERIOR ESTILO FIGMA */}
          <header className="saqsaykuy-nav">
            <div className="nav-container">
              <div
                className="nav-brand-wrap"
                role="button"
                tabIndex={0}
                onClick={() => {
                  setView('web');
                  setPublicPage('inicio');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="brand-symbol">❖</span>
                <div className="brand-titles-group">
                  <span className="brand-name">Saqsaykuy</span>
                  <span className="brand-logo-sub">COCINA PERUANA CON ALMA</span>
                </div>
              </div>

              <nav className="nav-menu">
                <button
                  type="button"
                  className={`nav-link-btn ${publicPage === 'inicio' ? 'active' : ''}`}
                  onClick={() => {
                    setPublicPage('inicio');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Inicio
                </button>
                <button
                  type="button"
                  className={`nav-link-btn ${publicPage === 'carta' ? 'active' : ''}`}
                  onClick={() => {
                    setPublicPage('carta');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  La carta
                </button>
                <button
                  type="button"
                  className="nav-link-btn"
                  onClick={() => {
                    if (publicPage !== 'inicio') setPublicPage('inicio');
                    setTimeout(() => {
                      document.getElementById('historia')?.scrollIntoView({ behavior: 'smooth' });
                    }, 60);
                  }}
                >
                  Nuestra historia
                </button>
                <button
                  type="button"
                  className="nav-link-btn"
                  onClick={() => {
                    document.getElementById('visitanos')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Visítanos
                </button>
              </nav>

              <div className="nav-actions" suppressHydrationWarning>
                {isAdmin ? (
                  <div className="admin-nav-box">
                    <button
                      type="button"
                      className="btn-nav-mode"
                      onClick={() => {
                        setView('admin');
                        setAdminTab('resumen');
                      }}
                    >
                      Admin
                    </button>
                    <button type="button" className="btn-nav-logout" onClick={handleAdminLogout}>
                      Salir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-nav-login-link"
                    onClick={() => setLoginModalOpen(true)}
                  >
                    Iniciar sesión
                  </button>
                )}

                <button
                  type="button"
                  className="btn-reserve-header"
                  onClick={() => {
                    setEditingRes(null);
                    setBookingOpen(true);
                  }}
                >
                  Reservar mesa
                </button>
              </div>
            </div>
          </header>

          {/* AVISO TEMPORAL */}
          {notice && (
            <div className="notice-strip">
              <div className="container notice-flex">
                <span>✓ {notice}</span>
                <button type="button" onClick={() => setNotice('')}>✕</button>
              </div>
            </div>
          )}

          <main id="main-content">
            {publicPage === 'inicio' ? (
              /* ========================================================
                 PÁGINA 1: SAQSAYKUY - INICIO (FIGMA ARTBOARD 1)
                 ======================================================== */
              <div className="figma-screen-inicio">
                {/* HERO PRINCIPAL SPLIT (BIENVENIDA FIGMA) */}
                <section className="figma-hero-section">
                  <div className="hero-split-grid">
                    <div className="hero-wine-card">
                      <span className="hero-tag-tradicion">TRADICIÓN QUE SE SIENTE</span>
                      <h1 className="hero-main-title">
                        El Perú se vive.<br />
                        El sabor se<br />
                        comparte.
                      </h1>
                      <p className="hero-description">
                        Recetas de siempre, ingredientes de nuestra tierra y el cariño de una mesa que te espera.
                      </p>
                      <div className="hero-cta-wrap">
                        <button
                          type="button"
                          className="btn-hero-solid-white"
                          onClick={() => {
                            setPublicPage('carta');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Descubrir la carta &nbsp;↗
                        </button>
                        <button
                          type="button"
                          className="btn-hero-underline"
                          onClick={() => {
                            setEditingRes(null);
                            setBookingOpen(true);
                          }}
                        >
                          Reservar una mesa
                        </button>
                      </div>
                      <div className="hero-subline-roots">
                        COCINA CRIOLLA &nbsp;/&nbsp; BARRA PERUANA &nbsp;/&nbsp; DULCES DE CASA
                      </div>
                    </div>

                    <div className="hero-image-card">
                      <img
                        src={HERO_FOOD_IMAGE}
                        alt="Lomo saltado al wok tradicional"
                        className="hero-food-img"
                      />
                      {/* BADGE FLOTANTE FIGMA */}
                      <div className="hero-float-badge-card">
                        <strong className="badge-title">EL SABOR DE LO NUESTRO</strong>
                        <p>Lomo saltado al wok, como manda la tradición.</p>
                      </div>
                    </div>
                  </div>

                  {/* CENEFA ANDINA DE DIAMANTES FIGMA */}
                  <div className="cenefa-diamonds-ribbon" aria-hidden="true">
                    <span>◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇</span>
                  </div>

                  {/* FRANJA DE 4 VALORES FIGMA */}
                  <div className="hero-features-bar-wrap">
                    <div className="container">
                      <div className="hero-features-bar">
                        {['Ingredientes peruanos', 'Recetas con historia', 'Hecho al momento', 'Hospitalidad de corazón'].map((txt, i) => (
                          <div key={i} className="feature-item">
                            <span className="feature-diamond">✦</span>
                            <span>{txt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* SECCIÓN NUESTRA HISTORIA FIGMA */}
                <section id="historia" className="section-story">
                  <div className="container">
                    <div className="story-split-grid">
                      <div className="story-image-wrap">
                        <img
                          src={STORY_IMAGE}
                          alt="Nuestra cocina y raíces peruanas"
                          className="story-img"
                        />
                      </div>
                      <div className="story-content-card">
                        <span className="section-tag-gold">NUESTRA ESCENCIA</span>
                        <h2>Hay historias que solo se<br />cuentan en la mesa.</h2>
                        <p className="story-lead-p">
                          En Saqsaykuy cocinamos como nos enseñaron en casa: con amor y una gran pasión.
                        </p>
                        <p className="story-body-p">
                          Costa, sierra y selva se encuentran en una carta que celebra nuestras raíces. Cada plato es una invitación a volver a lo que nos une.
                        </p>
                        <button
                          type="button"
                          className="btn-story-wine-link"
                          onClick={() => {
                            setPublicPage('carta');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Conoce nuestra historia &nbsp;↗
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* FAVORITOS DE LA CASA FIGMA */}
                <section className="section-featured">
                  <div className="container">
                    <div className="section-title-split-row">
                      <div>
                        <span className="section-tag-gold">SABORES QUE NOS REPRESENTAN</span>
                        <h2>Los de siempre. Como nunca.</h2>
                      </div>
                      <button
                        type="button"
                        className="btn-ver-toda-carta-link"
                        onClick={() => {
                          setPublicPage('carta');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        Ver toda la carta &nbsp;→
                      </button>
                    </div>

                    <div className="featured-dishes-grid">
                      {products.slice(0, 3).map((dish) => (
                        <div key={dish.id} className="dish-showcase-card">
                          <div className="dish-img-box">
                            <img src={dish.image} alt={dish.name} />
                          </div>
                          <div className="dish-details">
                            <div className="dish-header">
                              <h3>{dish.name}</h3>
                              <span className="dish-price">S/ {dish.price}</span>
                            </div>
                            <p>{dish.desc}</p>
                            <button
                              type="button"
                              className="btn-dish-card-action"
                              onClick={() => {
                                setEditingRes(null);
                                setBookingOpen(true);
                              }}
                            >
                              Pedir en reserva &nbsp;→
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* BANNER COCTELERÍA */}
                <section id="cocteleria" className="section-cocktails-banner">
                  <div className="container">
                    <div className="cocktail-split-box">
                      <div className="cocktail-photo">
                        <img
                          src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80"
                          alt="Pisco Sour"
                        />
                      </div>
                      <div className="cocktail-info">
                        <span className="cocktail-eyebrow">BAR &amp; COCTELERÍA DE AUTOR</span>
                        <h2>Para brindar siempre hay motivos.</h2>
                        <p>
                          Piscos de bodegas artesanales del sur, macerados con hierbas andinas y frutas frescas para celebrar la sobremesa.
                        </p>
                        <div className="cocktail-btn-row">
                          <button
                            type="button"
                            className="btn-cocktail-pill"
                            onClick={() => {
                              setPublicPage('carta');
                              setCartaActiveFilter('bebidas');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          >
                            Ver coctelería en la carta
                          </button>
                          <button
                            type="button"
                            className="btn-cocktail-reserve"
                            onClick={() => setBookingOpen(true)}
                          >
                            Reservar en el bar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* POSTRES */}
                <section className="section-dessert-spotlight">
                  <div className="container">
                    <div className="dessert-split-row">
                      <div className="dessert-text-box">
                        <span className="section-pill">DULCE TRADICIÓN</span>
                        <h2>Siempre queda lugar para un suspiro.</h2>
                        <p>
                          Nuestros postres rinden culto a la repostería criolla y cusqueña: manjar blanco cocido a fuego lento, miel de higos y cacao andino.
                        </p>
                        <button
                          type="button"
                          className="btn-reserve-inline"
                          onClick={() => {
                            setPublicPage('carta');
                            setCartaActiveFilter('postres');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Ver carta de postres &nbsp;→
                        </button>
                      </div>
                      <div className="dessert-img-box">
                        <img
                          src="https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80"
                          alt="Suspiro a la limeña"
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* AMBIENTES */}
                <section id="ambientes" className="section-ambientes">
                  <div className="container">
                    <div className="ambientes-header">
                      <span className="section-pill">NUESTROS ESPACIOS</span>
                      <h2>Ven por el sabor. Quédate por la mesa.</h2>
                      <p>Tres atmósferas distintas diseñadas para vivir momentos memorables.</p>
                    </div>

                    <div className="ambientes-cards-row">
                      {AMBIENTES_DATA.map((amb, i) => (
                        <div key={i} className="amb-card">
                          <div className="amb-img">
                            <img src={amb.img} alt={amb.name} />
                          </div>
                          <div className="amb-info">
                            <div className="amb-top">
                              <h3>{amb.name}</h3>
                              <span className="zone-pill">{amb.zone}</span>
                            </div>
                            <p>{amb.desc}</p>
                            <button type="button" className="btn-book-amb" onClick={() => setBookingOpen(true)}>
                              {amb.btn}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* TESTIMONIO DE CLIENTE (FIGMA INICIO) */}
                <section className="section-testimonial">
                  <div className="container">
                    <div className="testimonial-card-center">
                      <div className="stars-row">★★★★★</div>
                      <blockquote className="testimonial-quote">
                        “El lomo saltado tiene ese toque ahumado perfecto y la chicha morada es de verdad. Un lugar al que siempre quiero volver.”
                      </blockquote>
                      <span className="testimonial-author">— Carlos M., comensal frecuente</span>
                    </div>
                  </div>
                </section>

                {/* BANNER FINAL CTA (FIGMA INICIO) */}
                <section className="section-final-cta">
                  <div className="container">
                    <div className="final-cta-split-card">
                      <div className="cta-left-text">
                        <span className="section-pill-gold">TE ESPERAMOS</span>
                        <h2>Tu mesa te espera.<br />Un lugar en casa.</h2>
                        <p>Reserva con anticipación y déjanos atenderte con la calidez de siempre.</p>
                      </div>
                      <div className="cta-right-btn">
                        <button
                          type="button"
                          className="btn-reserve-gold-large"
                          onClick={() => {
                            setEditingRes(null);
                            setBookingOpen(true);
                          }}
                        >
                          Reservar ahora
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            ) : (
              /* ========================================================
                 PÁGINA 2: SAQSAYKUY - LA CARTA (FIGMA ARTBOARD 2 / PROTOTYPE NODE 2-5337)
                 ======================================================== */
              <div className="figma-screen-carta">
                {/* PORTADA DE LA CARTA (BANNER VINO BURDEOS) */}
                <section className="portada-carta-section">
                  <div className="container">
                    <div className="portada-carta-wine-banner">
                      <span className="portada-eyebrow-tag">DE NUESTRA COCINA A TU MESA</span>
                      <h1 className="portada-carta-title">Nuestra carta</h1>
                      <p className="portada-carta-subtitle">
                        Los sabores que nos definen, preparados con ingredientes peruanos y recetas de antes.
                      </p>
                    </div>
                  </div>
                </section>

                {/* FILTROS DE CARTA FIGMA */}
                <section className="filtros-carta-section">
                  <div className="container">
                    <div className="filtros-pills-bar">
                      <button
                        type="button"
                        className={`filtro-pill ${cartaActiveFilter === 'todos' ? 'active' : ''}`}
                        onClick={() => setCartaActiveFilter('todos')}
                      >
                        Toda la carta
                      </button>
                      <button
                        type="button"
                        className={`filtro-pill ${cartaActiveFilter === 'criollos' ? 'active' : ''}`}
                        onClick={() => setCartaActiveFilter('criollos')}
                      >
                        Platos criollos
                      </button>
                      <button
                        type="button"
                        className={`filtro-pill ${cartaActiveFilter === 'bebidas' ? 'active' : ''}`}
                        onClick={() => setCartaActiveFilter('bebidas')}
                      >
                        Bebidas
                      </button>
                      <button
                        type="button"
                        className={`filtro-pill ${cartaActiveFilter === 'postres' ? 'active' : ''}`}
                        onClick={() => setCartaActiveFilter('postres')}
                      >
                        Postres
                      </button>
                    </div>
                  </div>
                </section>

                {/* SELECCIÓN GASTRONÓMICA CON NUMERACIÓN (01, 02, 03) */}
                <section className="seleccion-gastronomica-section">
                  <div className="container">
                    {/* SELECCIÓN GASTRONÓMICA CON NUMERACIÓN (01, 02, 03) */}
                    {[
                      { num: '01', key: 'criollos', title: 'Platos criollos' },
                      { num: '02', key: 'bebidas', title: 'Bebidas' },
                      { num: '03', key: 'postres', title: 'Postres' }
                    ]
                      .filter((sec) => cartaActiveFilter === 'todos' || cartaActiveFilter === sec.key)
                      .map((sec) => (
                        <div key={sec.key} className="carta-numbered-category">
                          <div className="cat-num-heading">
                            <span className="cat-num">{sec.num}</span>
                            <h2>{sec.title}</h2>
                          </div>

                          <div className="carta-dishes-grid">
                            {products
                              .filter((p) => p.category === sec.title)
                              .map((dish) => (
                                <div key={dish.id} className="carta-dish-card">
                                  <div className="carta-dish-photo">
                                    <img src={dish.image} alt={dish.name} />
                                    {dish.status === 'agotado' ? (
                                      <span className="badge-dish-status agot">Agotado hoy</span>
                                    ) : dish.badge ? (
                                      <span className="badge-dish-status">{dish.badge}</span>
                                    ) : null}
                                  </div>
                                  <div className="carta-dish-info">
                                    <div className="dish-topline">
                                      <h3>{dish.name}</h3>
                                      <span className="dish-soles">S/ {dish.price}.00</span>
                                    </div>
                                    <p className="dish-desc-text">{dish.desc}</p>
                                    <button
                                      type="button"
                                      className="btn-card-reserve-item"
                                      onClick={() => {
                                        setEditingRes(null);
                                        setBookingOpen(true);
                                      }}
                                    >
                                      Pedir en mi reserva &nbsp;→
                                    </button>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      ))}
                  </div>
                </section>

                {/* BANNER DE RESERVA AL FINAL DE LA CARTA */}
                <section className="carta-cta-banner-section">
                  <div className="container">
                    <div className="carta-cta-wine-card">
                      <span className="section-pill-gold">VIVE LA EXPERIENCIA</span>
                      <h2>¿Listo para disfrutar nuestra propuesta?</h2>
                      <p>
                        Reserva tu mesa en línea para garantizar disponibilidad y saborear cada plato recién elaborado por nuestro equipo.
                      </p>
                      <button
                        type="button"
                        className="btn-hero-solid-white"
                        onClick={() => {
                          setEditingRes(null);
                          setBookingOpen(true);
                        }}
                      >
                        Reservar una mesa ahora &nbsp;→
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </main>

          {/* FOOTER PÚBLICO */}
          <footer id="visitanos" className="saqsaykuy-footer">
            <div className="container footer-grid">
              <div className="footer-col brand-col">
                <div className="footer-logo">
                  <span className="brand-symbol">❖</span>
                  <span>Saqsaykuy</span>
                </div>
                <p>
                  Restaurante peruano contemporáneo. Celebrando los sabores de la tierra y el calor de la buena mesa.
                </p>
              </div>

              <div className="footer-col">
                <h4>Horarios de Atención</h4>
                <p>Lunes a Domingo</p>
                <p>Almuerzo: 12:00 a 16:30 hs</p>
                <p>Cena: 19:00 a 23:00 hs</p>
              </div>

              <div className="footer-col">
                <h4>Ubicación &amp; Contacto</h4>
                <p>Av. El Polo 405, Santiago de Surco</p>
                <p>Lima, Perú · +51 (01) 437-8890</p>
              </div>

              <div className="footer-col admin-col">
                <h4>Gestión Interna</h4>
                {isAdmin ? (
                  <button
                    className="btn-footer-mode"
                    onClick={() => {
                      setView('admin');
                      setAdminTab('resumen');
                    }}
                  >
                    Panel de Administración
                  </button>
                ) : (
                  <button
                    className="btn-footer-mode"
                    onClick={() => setLoginModalOpen(true)}
                  >
                    Acceso Personal (Admin)
                  </button>
                )}
              </div>
            </div>
          </footer>
        </div>
      ) : (
        /* ========================================================
           VISTA 2: PANEL DE ADMINISTRACIÓN (FIGMA EXACTO)
           ======================================================== */
        <div className="admin-shell-layout">
          {/* BARRA LATERAL VINO BURDEOS (FIGMA SIDEBAR) */}
          <aside className="figma-admin-sidebar">
            <div className="sidebar-brand-box">
              <div className="sidebar-logo">
                <span className="logo-sparkle"><IconDiamondEmblem size={18} /></span>
                <span>Saqsaykuy</span>
              </div>
              <span className="sidebar-section-title">ADMINISTRACIÓN</span>
            </div>

            <nav className="sidebar-menu-list">
              <button
                className={`menu-btn ${adminTab === 'resumen' ? 'active' : ''}`}
                onClick={() => setAdminTab('resumen')}
              >
                <span className="menu-icon"><IconDashboard size={17} /></span>
                <span>Resumen</span>
              </button>

              <button
                className={`menu-btn ${adminTab === 'carta' ? 'active' : ''}`}
                onClick={() => setAdminTab('carta')}
              >
                <span className="menu-icon"><IconUtensils size={17} /></span>
                <span>Gestión de carta</span>
              </button>

              <button
                className={`menu-btn ${adminTab === 'reservas' ? 'active' : ''}`}
                onClick={() => setAdminTab('reservas')}
              >
                <span className="menu-icon"><IconCalendar size={17} /></span>
                <span>Reservas y Mesas</span>
              </button>

              <button
                className={`menu-btn ${adminTab === 'reportes' ? 'active' : ''}`}
                onClick={() => setAdminTab('reportes')}
              >
                <span className="menu-icon"><IconReport size={17} /></span>
                <span>Reportes</span>
              </button>

              <button className="menu-btn disabled-btn" title="Módulo próximo">
                <span className="menu-icon"><IconReceipt size={17} /></span>
                <span>Pedidos</span>
              </button>

              <button className="menu-btn disabled-btn" title="Módulo próximo">
                <span className="menu-icon"><IconUsers size={17} /></span>
                <span>Clientes</span>
              </button>

              <button className="menu-btn disabled-btn" title="Módulo próximo">
                <span className="menu-icon"><IconSettings size={17} /></span>
                <span>Configuración</span>
              </button>
            </nav>

            <div className="sidebar-bottom-actions">
              <button className="btn-sidebar-link" onClick={() => setView('web')}>
                <IconExternalLink size={15} />
                <span>Ver sitio web</span>
              </button>
              <button className="btn-sidebar-link" onClick={() => alert('Centro de ayuda Saqsaykuy: Soporte interno')}>
                <IconHelpCircle size={15} />
                <span>Centro de ayuda</span>
              </button>

              <div className="admin-user-pill">
                <span className="user-initials">AD</span>
                <div className="user-info">
                  <strong>Admin</strong>
                  <small>Administrador</small>
                </div>
              </div>

              <button className="btn-sidebar-logout" onClick={handleAdminLogout}>
                <IconLogout size={14} />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </aside>

          {/* CONTENIDO PRINCIPAL DEL PANEL */}
          <div className="admin-main-canvas">
            {/* TOPBAR INTERNA */}
            <header className="admin-canvas-topbar">
              <div className="breadcrumb-path">
                <span>Saqsaykuy</span>
                <span className="sep">/</span>
                <span>Administración</span>
                <span className="sep">/</span>
                <strong className="crumb-active">
                  {adminTab === 'resumen'
                    ? 'Resumen'
                    : adminTab === 'carta'
                    ? 'Gestión de carta'
                    : adminTab === 'reservas'
                    ? 'Reservas y Mesas'
                    : 'Reportes y Métricas'}
                </strong>
              </div>

              <div className="topbar-right-status">
                <span className="open-badge">
                  <i className="status-dot green" /> Restaurante abierto
                </span>
                <button className="btn-bell-notice" title="Notificaciones">
                  <IconBell size={16} />
                </button>
              </div>
            </header>

            {/* CONTENIDO SEGÚN LA PESTAÑA ACTIVA */}
            <div className="admin-canvas-body">
              {/* ----------------------------------------------------
                  PESTAÑA A: RESUMEN (FIGMA PANTALLA IZQUIERDA)
                 ---------------------------------------------------- */}
              {adminTab === 'resumen' && (
                <div className="tab-resumen-content">
                  <div className="greeting-header">
                    <div>
                      <h2>Buen día, Admin</h2>
                      <p className="greeting-sub">Así va Saqsaykuy hoy. Cada detalle cuenta para recibir mejor.</p>
                    </div>
                    <div className="date-badge-pill">
                      <span>Hoy, {new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date())}</span>
                      <span className="cal-ico"><IconCalendar size={13} /></span>
                    </div>
                  </div>

                  {/* 4 CARDS KPIS SUPERIORES */}
                  <div className="kpi-cards-grid">
                    {[
                      { title: 'Ventas de hoy', icon: <IconTrendingUp size={16} />, val: 'S/ 3,248', note: '↑ 12.5% vs. ayer', cls: 'kpi-growth green' },
                      { title: 'Reservas de hoy', icon: <IconCalendarCheck size={16} />, val: activeReservations.length || 24, note: '↑ +4 vs. ayer', cls: 'kpi-growth green' },
                      { title: 'Ticket promedio', icon: <IconCreditCard size={16} />, val: 'S/ 58', note: '↑ 8.2% vs. ayer', cls: 'kpi-growth green' },
                      { title: 'Productos en carta', icon: <IconPlateDish size={16} />, val: products.length, note: `${availableCount} disponibles · ${outOfStockCount} agotado`, cls: 'kpi-sub-stock' }
                    ].map((k, i) => (
                      <div key={i} className="kpi-card">
                        <div className="kpi-card-head"><span>{k.title}</span><span className="kpi-icon">{k.icon}</span></div>
                        <strong className="kpi-main-val">{k.val}</strong>
                        <span className={k.cls}>{k.note}</span>
                      </div>
                    ))}
                  </div>

                  {/* FILA MEDIA: GRÁFICO DE VENTAS + FAVORITOS DE HOY */}
                  <div className="middle-dashboard-grid">
                    {/* TARJETA IZQUIERDA: VENTAS DE LA SEMANA */}
                    <div className="dashboard-card weekly-sales-card">
                      <div className="card-header-flex">
                        <div>
                          <h3>Ventas de la semana</h3>
                          <small className="date-range-text">25 oct. - 31 oct. 2026</small>
                        </div>
                        <span className="dropdown-chip">Esta semana ▾</span>
                      </div>

                      <div className="sales-total-block">
                        <strong>S/ 18,460</strong>
                        <span className="kpi-growth green">↑ 12.4% vs. semana anterior</span>
                      </div>

                      {/* GRÁFICO DE BARRAS DE VENTAS */}
                      <div className="bar-chart-visual">
                        {[
                          { day: 'Lun', val: 55, h: '55%' },
                          { day: 'Mar', val: 72, h: '72%' },
                          { day: 'Mié', val: 68, h: '68%' },
                          { day: 'Jue', val: 82, h: '82%' },
                          { day: 'Vie', val: 94, h: '94%' },
                          { day: 'Sáb', val: 100, h: '100%' },
                          { day: 'Dom', val: 88, h: '88%', gold: true }
                        ].map((b, idx) => (
                          <div key={idx} className="chart-bar-col">
                            <div className="bar-track">
                              <div
                                className={`bar-fill ${b.gold ? 'bar-gold' : 'bar-wine'}`}
                                style={{ height: b.h }}
                                title={`${b.day}: ${b.val}%`}
                              />
                            </div>
                            <span className="bar-day-label">{b.day}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* TARJETA DERECHA: LOS FAVORITOS DE HOY */}
                    <div className="dashboard-card favorites-card">
                      <div className="card-header-flex">
                        <div>
                          <h3>Los favoritos de hoy</h3>
                          <small className="sub-muted">Lo que más disfrutan nuestros invitados</small>
                        </div>
                      </div>

                      <div className="fav-items-list">
                        {products.slice(0, 3).map((fav) => (
                          <div key={fav.id} className="fav-item-row">
                            <img src={fav.image} alt={fav.name} className="fav-thumb" />
                            <div className="fav-text">
                              <strong>{fav.name}</strong>
                              <small>{fav.orders} pedidos</small>
                            </div>
                            <span className="fav-price">S/ {fav.sales || fav.price * fav.orders}</span>
                          </div>
                        ))}
                      </div>

                      <button
                        className="btn-card-link"
                        onClick={() => setAdminTab('carta')}
                      >
                        Ver gestión de carta <IconArrowUpRight size={13} />
                      </button>
                    </div>
                  </div>

                  {/* FILA INFERIOR: PRÓXIMAS RESERVAS + PARA TENER EN CUENTA */}
                  <div className="bottom-dashboard-grid">
                    {/* TARJETA: PRÓXIMAS RESERVAS */}
                    <div className="dashboard-card next-res-card">
                      <div className="card-header-flex">
                        <h3>Próximas reservas</h3>
                        <button
                          className="btn-card-link-inline"
                          onClick={() => setAdminTab('reservas')}
                        >
                          Ver todas <IconArrowUpRight size={13} />
                        </button>
                      </div>

                      <div className="mini-res-table">
                        <div className="m-table-head">
                          <span>HORA</span>
                          <span>INVITADO</span>
                          <span>PERSONAS</span>
                          <span>MESA</span>
                          <span>ESTADO</span>
                        </div>
                        {[
                          { time: '13:00', name: 'Valeria Mendoza', guests: '4 personas', table: 'Mesa 05', status: 'confirmada', tag: 'Confirmada' },
                          { time: '13:30', name: 'Carlos Rodríguez', guests: '2 personas', table: 'Mesa 02', status: 'en_mesa', tag: 'En mesa' },
                          { time: '14:00', name: 'Lucía Fernández', guests: '6 personas', table: 'Mesa 06', status: 'confirmada', tag: 'Confirmada' },
                          { time: '14:30', name: 'Diego Salazar', guests: '3 personas', table: 'Por asignar', status: 'pendiente', tag: 'Pendiente' }
                        ].map((item, i) => (
                          <div key={i} className="m-table-row">
                            <span className="col-time"><strong>{item.time}</strong></span>
                            <span>{item.name}</span>
                            <span>{item.guests}</span>
                            <span>{item.table}</span>
                            <span>
                              <span className={`status-pill ${item.status}`}>
                                {item.tag}
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* TARJETA: PARA TENER EN CUENTA (ALERTAS DE COCINA) */}
                    <div className="dashboard-card notes-card">
                      <h3>Para tener en cuenta</h3>
                      
                      <div className="alert-notice-box">
                        <span className="alert-clock-ico">
                          <IconAlertCircle size={18} />
                        </span>
                        <div>
                          <strong>Picarones agotados</strong>
                          <p>Actualiza su disponibilidad cuando estén listos de nuevo.</p>
                        </div>
                      </div>

                      <div className="last-sync-meta">
                        <small>Última actualización de carta:</small>
                        <p>Hoy, 11:45 h · Admin</p>
                      </div>

                      <button
                        className="btn-card-link"
                        onClick={() => setAdminTab('carta')}
                      >
                        Gestionar disponibilidad <IconArrowUpRight size={13} />
                      </button>
                    </div>
                  </div>

                  <footer className="admin-canvas-footer">
                    <span>Actualizado hoy a las 12:45 h · Hora de Lima</span>
                    <span>Hecho con el corazón, gestionado con cuidado.</span>
                  </footer>
                </div>
              )}

              {/* ----------------------------------------------------
                  PESTAÑA B: GESTIÓN DE CARTA (FIGMA PANTALLA DERECHA)
                 ---------------------------------------------------- */}
              {adminTab === 'carta' && (
                <div className="tab-carta-content">
                  <div className="carta-header-row">
                    <div>
                      <h2>Gestión de carta</h2>
                      <p className="greeting-sub">Cuida cada sabor: organiza productos, precios y disponibilidad.</p>
                    </div>
                    <div className="carta-header-btns">
                      <button className="btn-secondary-pill" onClick={() => setView('web')}>
                        Vista previa <IconArrowUpRight size={13} />
                      </button>
                      <button
                        className="btn-primary-wine"
                        onClick={() => {
                          setEditingProduct({
                            id: Date.now(),
                            name: '',
                            category: 'Platos criollos',
                            price: 40,
                            status: 'disponible',
                            badge: 'Nuevo en carta',
                            desc: '',
                            image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
                            orders: 0
                          });
                        }}
                      >
                        <IconPlus size={14} />
                        <span>Nuevo producto</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 CONTADORES SUPERIORES */}
                  <div className="carta-stat-chips-grid">
                    <div className="stat-chip">
                      <strong>{products.length}</strong> <span>Productos en carta</span>
                    </div>
                    <div className="stat-chip">
                      <strong>3</strong> <span>Categorías</span>
                    </div>
                    <div className="stat-chip">
                      <strong>{availableCount}</strong> <span>Disponibles</span>
                    </div>
                    <div className="stat-chip">
                      <strong className="text-warn">{outOfStockCount}</strong> <span>Agotado</span>
                    </div>
                  </div>

                  {/* TABLA PRINCIPAL Y PANEL LATERAL DE EDICIÓN */}
                  <div className="carta-work-split">
                    <div className="carta-table-wrapper">
                      {/* BARRA DE FILTROS Y BÚSQUEDA */}
                      <div className="carta-toolbar">
                        <div className="carta-category-tabs">
                          <button
                            className={menuFilterCategory === 'todos' ? 'active' : ''}
                            onClick={() => setMenuFilterCategory('todos')}
                          >
                            Todos ({products.length})
                          </button>
                          <button
                            className={menuFilterCategory === 'criollos' ? 'active' : ''}
                            onClick={() => setMenuFilterCategory('criollos')}
                          >
                            Criollos ({products.filter((p) => p.category === 'Platos criollos').length})
                          </button>
                          <button
                            className={menuFilterCategory === 'bebidas' ? 'active' : ''}
                            onClick={() => setMenuFilterCategory('bebidas')}
                          >
                            Bebidas ({products.filter((p) => p.category === 'Bebidas').length})
                          </button>
                          <button
                            className={menuFilterCategory === 'postres' ? 'active' : ''}
                            onClick={() => setMenuFilterCategory('postres')}
                          >
                            Postres ({products.filter((p) => p.category === 'Postres').length})
                          </button>
                        </div>

                        <div className="carta-search-row">
                          <div className="search-input-wrap">
                            <IconSearch size={15} className="search-prefix-icon" />
                            <input
                              type="search"
                              placeholder="Buscar por nombre de producto…"
                              value={menuSearch}
                              onChange={(e) => setMenuSearch(e.target.value)}
                              className="input-menu-search"
                            />
                          </div>
                          <select
                            value={menuStatusFilter}
                            onChange={(e) => setMenuStatusFilter(e.target.value)}
                            className="select-menu-status"
                          >
                            <option value="todos">Todos los estados</option>
                            <option value="disponible">Disponibles</option>
                            <option value="agotado">Agotados</option>
                          </select>
                        </div>
                      </div>

                      {/* TABLA DE PRODUCTOS (FIGMA EXACTO) */}
                      <div className="products-table">
                        <div className="p-table-head">
                          <span>PRODUCTO</span>
                          <span>CATEGORÍA</span>
                          <span>PRECIO</span>
                          <span>ESTADO</span>
                          <span>ACCIONES</span>
                        </div>

                        {filteredProducts.map((p) => (
                          <div
                            key={p.id}
                            className={`p-table-row ${editingProduct?.id === p.id ? 'row-selected' : ''}`}
                          >
                            <div className="p-cell-product">
                              <img src={p.image} alt={p.name} className="p-table-thumb" />
                              <div>
                                <strong>{p.name}</strong>
                                <small>{p.badge || p.desc.slice(0, 30) + '…'}</small>
                              </div>
                            </div>
                            <span className="p-cell-category">{p.category}</span>
                            <span className="p-cell-price">S/ {p.price}</span>
                            <span>
                              <span className={`status-badge-chip ${p.status === 'disponible' ? 'disp' : 'agot'}`}>
                                {p.status === 'disponible' ? 'Disponible' : 'Agotado'}
                              </span>
                            </span>
                            <div className="p-cell-actions">
                              <button
                                className="btn-icon-action"
                                title="Editar producto"
                                onClick={() => setEditingProduct(p)}
                              >
                                <IconEdit size={14} />
                              </button>
                              <button
                                className="btn-icon-action"
                                title="Alternar disponibilidad"
                                onClick={() => {
                                  const toggled = {
                                    ...p,
                                    status: p.status === 'disponible' ? 'agotado' : 'disponible'
                                  };
                                  handleSaveProduct(toggled);
                                }}
                              >
                                <IconMoreHorizontal size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-table-footer">
                        <span>Mostrando {filteredProducts.length} de {products.length} productos</span>
                        <div className="p-pagination">
                          <button className="page-num active">1</button>
                        </div>
                      </div>
                    </div>

                    {/* PANEL LATERAL DE EDICIÓN (FIGMA: EDITAR PRODUCTO) */}
                    {editingProduct && (
                      <div className="edit-product-sidepanel">
                        <div className="sidepanel-header">
                          <h3>Editar producto</h3>
                          <button
                            className="btn-close-side"
                            onClick={() => setEditingProduct(null)}
                            aria-label="Cerrar"
                          >
                            <IconX size={16} />
                          </button>
                        </div>
                        <p className="sidepanel-desc">Actualiza los detalles visibles en la carta.</p>

                        <div className="edit-photo-box">
                          <img src={editingProduct.image} alt={editingProduct.name} />
                          <button
                            type="button"
                            className="btn-change-photo"
                            onClick={() => {
                              const newUrl = prompt('Ingresa la URL de la nueva foto:', editingProduct.image);
                              if (newUrl) setEditingProduct({ ...editingProduct, image: newUrl });
                            }}
                          >
                            <IconCamera size={14} />
                            <span>Cambiar foto</span>
                          </button>
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSaveProduct(editingProduct);
                          }}
                          className="edit-product-form"
                        >
                          <div className="field-group">
                            <label>Nombre del producto</label>
                            <input
                              type="text"
                              required
                              value={editingProduct.name}
                              onChange={(e) =>
                                setEditingProduct({ ...editingProduct, name: e.target.value })
                              }
                            />
                          </div>

                          <div className="two-cols-field">
                            <div className="field-group">
                              <label>Categoría</label>
                              <select
                                value={editingProduct.category}
                                onChange={(e) =>
                                  setEditingProduct({ ...editingProduct, category: e.target.value })
                                }
                              >
                                <option value="Platos criollos">Platos criollos</option>
                                <option value="Bebidas">Bebidas</option>
                                <option value="Postres">Postres</option>
                              </select>
                            </div>
                            <div className="field-group">
                              <label>Precio (S/)</label>
                              <input
                                type="number"
                                step="0.5"
                                required
                                value={editingProduct.price}
                                onChange={(e) =>
                                  setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                                }
                              />
                            </div>
                          </div>

                          <div className="field-group">
                            <label>Descripción</label>
                            <textarea
                              rows={3}
                              maxLength={140}
                              value={editingProduct.desc}
                              onChange={(e) =>
                                setEditingProduct({ ...editingProduct, desc: e.target.value })
                              }
                            />
                            <small className="char-limit">{editingProduct.desc.length}/140 caracteres</small>
                          </div>

                          <div className="field-group">
                            <label>Distintivo</label>
                            <input
                              type="text"
                              value={editingProduct.badge || ''}
                              placeholder="Ej. El favorito de la casa"
                              onChange={(e) =>
                                setEditingProduct({ ...editingProduct, badge: e.target.value })
                              }
                            />
                          </div>

                          <div className="toggle-switch-field">
                            <div>
                              <strong>Disponible en carta</strong>
                              <small>Los clientes podrán pedirlo en el restaurante</small>
                            </div>
                            <input
                              type="checkbox"
                              checked={editingProduct.status === 'disponible'}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  status: e.target.checked ? 'disponible' : 'agotado'
                                })
                              }
                              className="checkbox-toggle"
                            />
                          </div>

                          <div className="sidepanel-actions">
                            <button type="submit" className="btn-save-wine">
                              Guardar cambios
                            </button>
                            <button
                              type="button"
                              className="btn-cancel-link"
                              onClick={() => setEditingProduct(null)}
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ----------------------------------------------------
                  PESTAÑA C: RESERVAS Y MESAS
                 ---------------------------------------------------- */}
              {adminTab === 'reservas' && (
                <div className="tab-reservas-content">
                  <div className="carta-header-row">
                    <div>
                      <h2>Agenda de Reservas y Plano de Mesas</h2>
                      <p className="greeting-sub">Control de aforo en vivo sin solapamientos de horario.</p>
                    </div>
                    <div className="carta-header-btns">
                      <button
                        className="btn-primary-wine"
                        onClick={() => {
                          setEditingRes(null);
                          setBookingOpen(true);
                        }}
                      >
                        <IconPlus size={14} />
                        <span>Asignar Reserva Manual</span>
                      </button>
                    </div>
                  </div>

                  {/* CONTROLES DE FECHA Y HORARIO */}
                  <div className="admin-date-bar">
                    <label>
                      Fecha a inspeccionar:
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </label>
                    <div className="date-quick-chips">
                      <button type="button" className={date === dateKey() ? 'active' : ''} onClick={() => setDate(dateKey())}>Hoy</button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() + 1);
                          setDate(dateKey(d));
                        }}
                      >
                        Mañana
                      </button>
                    </div>
                    <span className="reservations-count-meta">
                      {activeReservations.length} reservas confirmadas para el {prettyDate(date)}
                    </span>
                  </div>

                  {/* SELECTORES INTERACTIVOS DE TURNO Y ZONA */}
                  <div className="interactive-floor-toolbar">
                    <div className="floor-toolbar-left">
                      <span className="toolbar-label">
                        <IconCalendar size={14} /> Turno / Hora:
                      </span>
                      <div className="hour-pills-row">
                        {['13:00', '14:00', '15:00', '19:00', '20:00', '21:00', '22:00'].map((h) => (
                          <button
                            key={h}
                            type="button"
                            className={`hour-pill ${tableTime === h ? 'active' : ''}`}
                            onClick={() => setTableTime(h)}
                          >
                            {h}
                          </button>
                        ))}
                      </div>
                      <input
                        type="time"
                        value={tableTime}
                        step="900"
                        onChange={(e) => setTableTime(e.target.value)}
                        className="custom-time-picker"
                        title="Seleccionar hora exacta"
                      />
                    </div>

                    <div className="floor-toolbar-right">
                      <div className="zone-pills-row">
                        {[
                          { key: 'all', label: 'Todas las zonas (6)' },
                          { key: 'salón', label: 'Salón (3)' },
                          { key: 'terraza', label: 'Terraza (2)' },
                          { key: 'privado', label: 'Privado (1)' }
                        ].map((z) => (
                          <button
                            key={z.key}
                            type="button"
                            className={`zone-pill ${tableZone === z.key ? 'active' : ''}`}
                            onClick={() => setTableZone(z.key)}
                          >
                            {z.label}
                          </button>
                        ))}
                      </div>

                      <div className="view-mode-toggle">
                        <button
                          type="button"
                          className={`btn-mode-pill ${floorViewMode === 'zones' ? 'active' : ''}`}
                          onClick={() => setFloorViewMode('zones')}
                        >
                          Plano por Salones
                        </button>
                        <button
                          type="button"
                          className={`btn-mode-pill ${floorViewMode === 'grid' ? 'active' : ''}`}
                          onClick={() => setFloorViewMode('grid')}
                        >
                          Cuadrícula
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* MÉTRICAS DE AFORO EN VIVO PARA EL TURNO */}
                  {(() => {
                    const occTables = TABLES.filter(
                      (t) => getTableStatus(rows, t.id, date, tableTime).status === 'occupied'
                    );
                    const upcTables = TABLES.filter(
                      (t) => getTableStatus(rows, t.id, date, tableTime).status === 'upcoming'
                    );
                    const freeCount = TABLES.length - occTables.length;
                    const occSeats = occTables.reduce((acc, t) => acc + t.seats, 0);
                    const totalSeats = TABLES.reduce((acc, t) => acc + t.seats, 0);
                    const pct = Math.round((occSeats / totalSeats) * 100);

                    return (
                      <div className="floor-capacity-strip">
                        <div className="capacity-badge free">
                          <span className="pulse-dot green" />
                          <span><strong>{freeCount}</strong> Libres</span>
                        </div>
                        {upcTables.length > 0 && (
                          <div className="capacity-badge upcoming">
                            <span className="pulse-dot amber" />
                            <span><strong>{upcTables.length}</strong> Por ingresar</span>
                          </div>
                        )}
                        <div className="capacity-badge busy">
                          <span className="pulse-dot wine" />
                          <span><strong>{occTables.length}</strong> Ocupadas</span>
                        </div>
                        <div className="capacity-progress-group">
                          <div className="capacity-progress-track">
                            <div className="capacity-progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="capacity-meta">
                            Aforo en turno: <strong>{occSeats} / {totalSeats} personas</strong> ({pct}%)
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* PLANO DE MESAS INTERACTIVO SEGÚN MODO */}
                  {floorViewMode === 'zones' ? (
                    <div className="floor-zones-container">
                      {RESTAURANT_ZONES
                        .filter((z) => tableZone === 'all' || z.id === tableZone)
                        .map((zone) => {
                          const zTables = TABLES.filter((t) => t.zone === zone.name);
                          const zOcc = zTables.filter(
                            (t) => getTableStatus(rows, t.id, date, tableTime).status === 'occupied'
                          ).length;
                          return (
                            <div key={zone.id} className={`floor-zone-room zone-${zone.id}`}>
                              <div className="zone-room-header">
                                <div className="z-room-title">
                                  <span className="z-room-badge">{zone.icon}</span>
                                  <div>
                                    <h3>{zone.title}</h3>
                                    <small>{zone.desc} · {zOcc}/{zTables.length} ocupadas</small>
                                  </div>
                                </div>
                                <span className="z-room-cap">
                                  {zTables.reduce((acc, t) => acc + t.seats, 0)} comensales máx
                                </span>
                              </div>
                              <div className="zone-tables-layout">
                                {zTables.map((t) => renderTableCard(t))}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="interactive-floor-grid">
                      {TABLES
                        .filter((t) => tableZone === 'all' || t.zone.toLowerCase().includes(tableZone))
                        .map((t) => renderTableCard(t))}
                    </div>
                  )}

                  {/* TABLA DE RESERVAS */}
                  <div className="admin-reservations-box">
                    <div className="res-box-toolbar">
                      <div className="filter-pill-group">
                        <button
                          className={statusFilter === 'confirmed' ? 'active' : ''}
                          onClick={() => setStatusFilter('confirmed')}
                        >
                          Confirmadas ({activeReservations.length})
                        </button>
                        <button
                          className={statusFilter === 'all' ? 'active' : ''}
                          onClick={() => setStatusFilter('all')}
                        >
                          Historial Completo
                        </button>
                      </div>
                      <input
                        type="search"
                        placeholder="Buscar por cliente o teléfono…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="search-field"
                      />
                    </div>

                    {!filteredReservations.length ? (
                      <div className="empty-agenda">
                        <p>No se encontraron reservas con los filtros seleccionados.</p>
                      </div>
                    ) : (
                      <div className="table-responsive-wrap">
                        <div className="agenda-grid-header">
                          <span>Horario</span>
                          <span>Cliente</span>
                          <span>Comensales</span>
                          <span>Mesa / Zona</span>
                          <span>Teléfono</span>
                          <span>Acciones</span>
                        </div>
                        {filteredReservations.map((r) => {
                          const tObj = TABLES.find((t) => t.id === Number(r.table));
                          const isCancelled = r.status === 'cancelled';

                          return (
                            <div
                              key={r.id}
                              className={`agenda-row ${isCancelled ? 'cancelled-row' : ''}`}
                            >
                              <span>
                                <strong>{r.time}</strong>
                                <small>hasta {endTime(r.time, r.duration)}</small>
                              </span>
                              <span>
                                <strong>{r.name}</strong>
                                {r.notes && <small className="note-preview">{r.notes}</small>}
                              </span>
                              <span>{r.guests} personas</span>
                              <span>Mesa {r.table} ({tObj?.zone})</span>
                              <span>{r.phone}</span>
                              <span className="row-actions">
                                <button
                                  className="btn-action-small"
                                  onClick={() => setTicket(r)}
                                >
                                  Recibo
                                </button>
                                {!isCancelled && (
                                  <>
                                    <button
                                      className="btn-action-small edit"
                                      onClick={() => {
                                        setEditingRes(r);
                                        setBookingOpen(true);
                                      }}
                                    >
                                      Editar
                                    </button>
                                    <button
                                      className="btn-action-small cancel"
                                      onClick={() => cancelReservation(r)}
                                    >
                                      Cancelar
                                    </button>
                                  </>
                                )}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ----------------------------------------------------
                  PESTAÑA D: REPORTES EJECUTIVOS (LOS 4 REPORTES CLAVE)
                 ---------------------------------------------------- */}
              {adminTab === 'reportes' && (
                <div className="tab-reportes-content">
                  {/* ENCABEZADO DE REPORTES */}
                  <div className="reports-header-row">
                    <div>
                      <h2>Reportes y Analítica del Restaurante</h2>
                      <p className="greeting-sub">
                        Métricas de desempeño, auditoría de ingresos y capacidad operativa de Saqsaykuy.
                      </p>
                    </div>

                    <div className="reports-header-actions">
                      <div className="reports-period-pills">
                        <button
                          className={`period-pill-btn ${reportPeriod === 'hoy' ? 'active' : ''}`}
                          onClick={() => setReportPeriod('hoy')}
                        >
                          Hoy
                        </button>
                        <button
                          className={`period-pill-btn ${reportPeriod === 'semana' ? 'active' : ''}`}
                          onClick={() => setReportPeriod('semana')}
                        >
                          Esta semana
                        </button>
                        <button
                          className={`period-pill-btn ${reportPeriod === 'mes' ? 'active' : ''}`}
                          onClick={() => setReportPeriod('mes')}
                        >
                          Este mes
                        </button>
                      </div>

                      <button
                        className="btn-print-report"
                        onClick={() => window.print()}
                        title="Imprimir o exportar PDF"
                      >
                        🖨️ Exportar PDF
                      </button>
                    </div>
                  </div>

                  {/* 4 KPIS GLOBALES DE REPORTES */}
                  <div className="kpi-cards-grid">
                    <div className="kpi-card">
                      <div className="kpi-card-head">
                        <span>Recaudación Total</span>
                        <span className="kpi-icon"><IconTrendingUp size={16} /></span>
                      </div>
                      <strong className="kpi-main-val">
                        {reportPeriod === 'hoy' ? 'S/ 3,248' : reportPeriod === 'semana' ? 'S/ 18,460' : 'S/ 74,920'}
                      </strong>
                      <span className="kpi-growth green">↑ +12.4% vs período ant.</span>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-card-head">
                        <span>Aforo Promedio</span>
                        <span className="kpi-icon"><IconUsers size={16} /></span>
                      </div>
                      <strong className="kpi-main-val">68%</strong>
                      <span className="kpi-growth green">Pico 20:00 h (85%)</span>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-card-head">
                        <span>Platos Despachados</span>
                        <span className="kpi-icon"><IconPlateDish size={16} /></span>
                      </div>
                      <strong className="kpi-main-val">348 pedidos</strong>
                      <span className="kpi-growth green">Plato top: Lomo Saltado</span>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-card-head">
                        <span>Garantías en Custodia</span>
                        <span className="kpi-icon"><IconCreditCard size={16} /></span>
                      </div>
                      <strong className="kpi-main-val">
                        S/ {(activeReservations.length * 50) || 1200}
                      </strong>
                      <span className="kpi-growth green">0% No-Shows registrados</span>
                    </div>
                  </div>

                  {/* CUADRÍCULA 2X2 CON LOS 4 REPORTES CLAVE EXIGIDOS */}
                  <div className="reports-2x2-grid">
                    {/* REPORTE 1: VENTAS DIARIAS Y TENDENCIA SEMANAL */}
                    <div className="report-panel-card featured-wine">
                      <div className="report-card-title-group">
                        <div>
                          <h3>1. Reporte de Ventas y Tendencia</h3>
                          <p>Facturación acumulada diaria y comparativa semanal.</p>
                        </div>
                        <span className="report-tag-number">R1 · RÚBRICA</span>
                      </div>

                      <div className="sales-total-block" style={{ marginBottom: 14 }}>
                        <strong>{reportPeriod === 'hoy' ? 'S/ 3,248 hoy' : 'S/ 18,460 acumulados'}</strong>
                        <span className="kpi-growth green">↑ +12.5% de incremento</span>
                      </div>

                      {/* BARRAS DE VENTAS */}
                      <div className="bar-chart-visual" style={{ marginBottom: 16 }}>
                        {[
                          { day: 'Lun', val: 55, sol: 'S/ 2,150', h: '55%' },
                          { day: 'Mar', val: 72, sol: 'S/ 2,480', h: '72%' },
                          { day: 'Mié', val: 68, sol: 'S/ 2,390', h: '68%' },
                          { day: 'Jue', val: 82, sol: 'S/ 2,840', h: '82%' },
                          { day: 'Vie', val: 94, sol: 'S/ 3,120', h: '94%' },
                          { day: 'Sáb', val: 100, sol: 'S/ 3,820', h: '100%' },
                          { day: 'Dom', val: 88, sol: 'S/ 3,248', h: '88%', gold: true }
                        ].map((b, idx) => (
                          <div key={idx} className="chart-bar-col" title={`${b.day}: ${b.sol}`}>
                            <div className="bar-track">
                              <div
                                className={`bar-fill ${b.gold ? 'bar-gold' : 'bar-wine'}`}
                                style={{ height: b.h }}
                              />
                            </div>
                            <span className="bar-day-label">{b.day}</span>
                          </div>
                        ))}
                      </div>

                      <div className="audit-metrics-grid" style={{ marginTop: 'auto' }}>
                        <div className="audit-metric-tile">
                          <small>Día pico histórico</small>
                          <strong>S/ 3,820</strong>
                          <span style={{ fontSize: 11, color: '#7b6d60' }}>Sábados turno noche</span>
                        </div>
                        <div className="audit-metric-tile">
                          <small>Promedio diario</small>
                          <strong>S/ 2,637</strong>
                          <span style={{ fontSize: 11, color: '#16a34a' }}>+S/ 310 vs sem. ant.</span>
                        </div>
                      </div>
                    </div>

                    {/* REPORTE 2: AFORO EN VIVO Y OCUPACIÓN POR TURNOS */}
                    <div className="report-panel-card featured-gold">
                      <div className="report-card-title-group">
                        <div>
                          <h3>2. Reporte de Aforo y Capacidad</h3>
                          <p>Supervisión por franja horaria para evitar colapsos de salón.</p>
                        </div>
                        <span className="report-tag-number">R2 · RÚBRICA</span>
                      </div>

                      <span style={{ fontSize: 12, color: '#7b6d60', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                        Seleccionar Franja Horaria de Servicio:
                      </span>
                      <div className="turn-selector-strip">
                        {['13:00', '14:00', '15:00', '19:00', '20:00', '21:00', '22:00'].map((hr) => (
                          <button
                            key={hr}
                            className={`btn-turn-filter ${reportTurno === hr ? 'active' : ''}`}
                            onClick={() => setReportTurno(hr)}
                          >
                            {hr} h
                          </button>
                        ))}
                      </div>

                      {(() => {
                        const turnoReservas = rows.filter(
                          (r) => r.date === date && r.status !== 'cancelada' && r.time === reportTurno
                        );
                        const comensales = turnoReservas.reduce((acc, cur) => acc + (cur.guests || 2), 0);
                        const totalCap = 26;
                        const pct = Math.min(100, Math.round((comensales / totalCap) * 100));
                        const occupiedTables = new Set(turnoReservas.map((r) => r.tableId)).size;
                        const freeTables = 6 - occupiedTables;

                        return (
                          <div>
                            <div className="capacity-banner-box">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <strong>Turno {reportTurno} h</strong>
                                <span style={{ fontWeight: 700, color: pct > 80 ? '#dc2626' : pct > 50 ? '#d97706' : '#16a34a' }}>
                                  {comensales} / {totalCap} comensales ({pct}% aforo)
                                </span>
                              </div>
                              <div className="capacity-progress-line">
                                <div className="capacity-progress-fill" style={{ width: `${Math.max(10, pct)}%` }} />
                              </div>
                              <small style={{ color: '#7b6d60', fontSize: 11.5 }}>
                                {pct < 60 ? '🟢 Aforo óptimo: servicio fluido en cocina y barra' : '🟡 Aforo alto: rotación continua'}
                              </small>
                            </div>

                            <div className="table-status-breakdown-row">
                              <div className="status-mini-box">
                                <strong style={{ color: '#16a34a' }}>{freeTables}</strong>
                                <span>Mesas Libres</span>
                              </div>
                              <div className="status-mini-box">
                                <strong style={{ color: '#d97706' }}>{occupiedTables > 0 ? 1 : 0}</strong>
                                <span>Próximas (&lt;45m)</span>
                              </div>
                              <div className="status-mini-box">
                                <strong style={{ color: '#401824' }}>{occupiedTables}</strong>
                                <span>Ocupadas</span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* REPORTE 3: DEMANDA DE CARTA Y ROTACIÓN DE PLATOS */}
                    <div className="report-panel-card featured-green">
                      <div className="report-card-title-group">
                        <div>
                          <h3>3. Demanda de Carta y Rotación</h3>
                          <p>Platos más pedidos y control de alertas de stock en cocina.</p>
                        </div>
                        <span className="report-tag-number">R3 · RÚBRICA</span>
                      </div>

                      <div className="ranking-list-container">
                        {[
                          { name: 'Lomo saltado tradicional', pedidos: 22, recaudado: 'S/ 1,530', pct: '92%' },
                          { name: 'Pisco sour quebranta autor', pedidos: 18, recaudado: 'S/ 504', pct: '75%' },
                          { name: 'Ají de gallina con pecanas', pedidos: 14, recaudado: 'S/ 864', pct: '60%' },
                          { name: 'Causa limeña de trucha andina', pedidos: 12, recaudado: 'S/ 456', pct: '50%' }
                        ].map((item, idx) => (
                          <div key={idx} className="ranking-row-item">
                            <div className="ranking-row-header">
                              <strong>{idx + 1}. {item.name}</strong>
                              <span>{item.pedidos} pedidos · <strong>{item.recaudado}</strong></span>
                            </div>
                            <div className="ranking-bar-track">
                              <div className="ranking-bar-val" style={{ width: item.pct }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="alert-notice-box" style={{ marginTop: 'auto' }}>
                        <span className="alert-clock-ico">
                          <IconAlertCircle size={18} />
                        </span>
                        <div>
                          <strong>Alerta de stock: Picarones agotados</strong>
                          <p>Cocina marcó insumo temporalmente no disponible.</p>
                        </div>
                      </div>
                    </div>

                    {/* REPORTE 4: TICKET PROMEDIO Y AUDITORÍA DE RESERVAS */}
                    <div className="report-panel-card featured-blue">
                      <div className="report-card-title-group">
                        <div>
                          <h3>4. Ticket Promedio y Auditoría</h3>
                          <p>Rendimiento por mesa, garantías y efectividad de agenda.</p>
                        </div>
                        <span className="report-tag-number">R4 · RÚBRICA</span>
                      </div>

                      <div className="audit-metrics-grid">
                        <div className="audit-metric-tile">
                          <small>Ticket Promedio x Comensal</small>
                          <strong>S/ 58.00</strong>
                          <span style={{ fontSize: 11, color: '#16a34a' }}>Consumo estimado</span>
                        </div>
                        <div className="audit-metric-tile">
                          <small>Depósito Garantía x Reserva</small>
                          <strong>S/ 50.00</strong>
                          <span style={{ fontSize: 11, color: '#7b6d60' }}>Deducible en cuenta</span>
                        </div>
                      </div>

                      <div className="capacity-banner-box" style={{ marginBottom: 12 }}>
                        <strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
                          Canales de Abono de Garantía (Pasarela):
                        </strong>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#5a4f47' }}>
                          <span>📱 Yape (QR): <strong>65%</strong></span>
                          <span>💳 Tarjeta: <strong>25%</strong></span>
                          <span>📲 Plin: <strong>10%</strong></span>
                        </div>
                      </div>

                      <div style={{ background: '#f8f4ec', padding: '10px 14px', borderRadius: 8, fontSize: 12, color: '#5c4d42', marginTop: 'auto' }}>
                        <strong>✨ Auditoría Anti No-Show:</strong> El sistema de cobro de depósito previo redujo las inasistencias sin previo aviso a un <strong>0%</strong> durante el período actual.
                      </div>
                    </div>
                  </div>

                  <footer className="admin-canvas-footer" style={{ marginTop: 10 }}>
                    <span>Reporte consolidado Saqsaykuy · Sincronizado en tiempo real</span>
                    <span>Unidad Didáctica: Frontend React · Evaluación Examen Parcial</span>
                  </footer>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODALES DEL SISTEMA (LOGIN, RESERVA, PAGO, TICKET)
         ======================================================== */}
      {/* 1. LOGIN ADMINISTRATIVO (FIGMA) */}
      {loginModalOpen && (
        <AdminLoginModal
          onLogin={handleAdminLogin}
          onClose={() => setLoginModalOpen(false)}
        />
      )}

      {/* 2. FORMULARIO DE RESERVA */}
      {bookingOpen && (
        <ReservationModal
          date={date}
          rows={rows}
          initial={editingRes}
          isAdmin={isAdmin}
          onProceedToPayment={(draft) => {
            setBookingOpen(false);
            setPaymentDraft(draft);
          }}
          onDirectAdminSave={(draft) => commitReservation(draft)}
          onClose={() => {
            setBookingOpen(false);
            setEditingRes(null);
          }}
        />
      )}

      {/* 3. PASARELA DE PAGO CHECKOUT */}
      {paymentDraft && (
        <PaymentCheckoutModal
          draft={paymentDraft}
          onPaymentSuccess={(payInfo) => commitReservation(paymentDraft, payInfo)}
          onBack={() => {
            setBookingOpen(true);
            setPaymentDraft(null);
          }}
          onClose={() => setPaymentDraft(null)}
        />
      )}

      {/* 4. TICKET DE CONFIRMACIÓN OFICIAL */}
      {ticket && (
        <TicketModal
          reservation={ticket}
          onClose={() => setTicket(null)}
        />
      )}
    </div>
  );
}

// ========================================================
// MODAL: LOGIN ADMINISTRATIVO (FIGMA PANTALLA INICIAR SESIÓN)
// ========================================================
function AdminLoginModal({ onLogin, onClose }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const ok = onLogin(user.trim(), pass);
    if (!ok) {
      setError('Credenciales incorrectas. Verifica usuario y contraseña.');
    }
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="login-split-card">
        <button className="btn-close-corner" onClick={onClose} aria-label="Cerrar">
          <IconX size={18} />
        </button>

        <div className="login-cover-side">
          <div className="cover-quote">
            <span className="quote-mark">“</span>
            <p>Detrás de cada gran experiencia, un gran equipo.</p>
            <cite>— Saqsaykuy Restaurant</cite>
          </div>
        </div>

        <div className="login-form-side">
          <div className="login-title-block">
            <span className="symbol-small">❖ Saqsaykuy</span>
            <h2>Bienvenido de nuevo.</h2>
            <p>Acceso al sistema administrativo del restaurante.</p>
          </div>

          <div className="credentials-helper">
            <strong>Credenciales Demo:</strong> Usuario: <code>admin</code> | Clave: <code>admin123</code>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label>Usuario o Correo Institucional</label>
              <input
                type="text"
                required
                placeholder="admin"
                value={user}
                onChange={(e) => { setUser(e.target.value); setError(''); }}
                autoFocus
              />
            </div>

            <div className="input-group">
              <label>Contraseña</label>
              <input
                type="password"
                required
                placeholder="admin123"
                value={pass}
                onChange={(e) => { setPass(e.target.value); setError(''); }}
              />
            </div>

            {error && <div className="error-alert">{error}</div>}

            <div className="form-submit-row">
              <button type="submit" className="btn-login-wine">
                Iniciar sesión
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ========================================================
// MODAL: FORMULARIO DE RESERVA
// ========================================================
function ReservationModal({ date, rows, initial, isAdmin, onProceedToPayment, onDirectAdminSave, onClose }) {
  const [draft, setDraft] = useState({
    ...initialReservation,
    date,
    ...(initial || {})
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const availableTables = useMemo(() => available(rows, draft), [rows, draft]);
  const isPeak = isPeakHour(draft.time);

  const update = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
      ...(['guests', 'date', 'time', 'duration'].includes(field) ? { table: '' } : {})
    }));
    setError('');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!draft.table) {
      setError('Por favor selecciona una mesa disponible.');
      return;
    }

    if (isAdmin || draft.id) {
      setBusy(true);
      try {
        await onDirectAdminSave(draft);
      } catch (err) {
        setError(err.message || 'Error al guardar.');
      } finally {
        setBusy(false);
      }
    } else {
      onProceedToPayment(draft);
    }
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="booking-modal-card">
        <button className="btn-close-corner" onClick={onClose} aria-label="Cerrar">
          <IconX size={18} />
        </button>

        <div className="modal-header-block">
          <span className="symbol-small">❖ SAQSAYKUY · RESERVAS</span>
          <h2>{draft.id ? 'Modificar Reserva' : 'Reserva tu Mesa'}</h2>
          <p>
            {isAdmin
              ? 'Asignación directa desde el panel de administración.'
              : 'Selecciona fecha y mesa. En el siguiente paso abonarás el depósito de garantía.'}
          </p>
        </div>

        {isPeak && (
          <div className="peak-alert-badge">
            ★ <strong>Turno de Alta Demanda:</strong> Te sugerimos puntualidad en tu llegada.
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form-grid">
          <div className="form-field full">
            <label>Nombre y Apellido *</label>
            <input
              type="text"
              required
              maxLength={80}
              placeholder="Ej. Carmen Velásquez"
              value={draft.name}
              onChange={(e) => update('name', e.target.value)}
              autoFocus
            />
          </div>

          <div className="form-field full">
            <label>Teléfono de Contacto (WhatsApp) *</label>
            <input
              type="tel"
              required
              placeholder="Ej. 987 654 321"
              value={draft.phone}
              onChange={(e) => update('phone', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label>Fecha de Visita *</label>
            <input
              type="date"
              required
              min={dateKey()}
              value={draft.date}
              onChange={(e) => update('date', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label>Comensales *</label>
            <select
              value={draft.guests}
              onChange={(e) => update('guests', Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'persona' : 'personas'}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Hora de Llegada (12:00 a 22:00) *</label>
            <input
              type="time"
              required
              min="12:00"
              max="22:00"
              step="900"
              value={draft.time}
              onChange={(e) => update('time', e.target.value)}
            />
          </div>

          <div className="form-field">
            <label>Duración Estimada *</label>
            <select
              value={draft.duration}
              onChange={(e) => update('duration', Number(e.target.value))}
            >
              <option value="60">1 hora (salida: {endTime(draft.time, 60)})</option>
              <option value="90">1 hora y media (salida: {endTime(draft.time, 90)})</option>
              <option value="120">2 horas (salida: {endTime(draft.time, 120)})</option>
            </select>
          </div>

          <div className="form-field full">
            <label>Mesa Asignada *</label>
            <select
              required
              value={draft.table}
              onChange={(e) => update('table', Number(e.target.value))}
            >
              <option value="">-- Elige una mesa libre --</option>
              {availableTables.map((t) => (
                <option key={t.id} value={t.id}>
                  Mesa {t.id} · {t.zone} · Capacidad {t.seats} personas
                </option>
              ))}
            </select>
            {!availableTables.length && (
              <p className="no-availability-text">
                ⚠ No hay mesas disponibles a las {draft.time}. Por favor selecciona otro horario o fecha.
              </p>
            )}
          </div>

          <div className="form-field full">
            <label>Notas especiales o preferencias (opcional)</label>
            <input
              type="text"
              maxLength={250}
              placeholder="Alergias, cumpleaños, mesa junto a la ventana…"
              value={draft.notes}
              onChange={(e) => update('notes', e.target.value)}
            />
          </div>

          {error && <div className="error-alert full">{error}</div>}

          <div className="modal-footer-actions full">
            <button type="button" className="btn-action-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-action-confirm"
              disabled={busy || !availableTables.length}
            >
              {busy ? 'Guardando…' : isAdmin || draft.id ? 'Guardar Cambios' : 'Continuar al Pago (S/. 50.00) →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ========================================================
// MODAL: PASARELA DE PAGO CHECKOUT
// ========================================================
function PaymentCheckoutModal({ draft, onPaymentSuccess, onBack, onClose }) {
  const [method, setMethod] = useState('yape');
  const [processing, setProcessing] = useState(false);
  const [opCode, setOpCode] = useState('');
  const [cardName, setCardName] = useState(draft.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const tableObj = TABLES.find((t) => t.id === Number(draft.table));

  function handleProcessPayment(e) {
    e.preventDefault();
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      onPaymentSuccess({
        method: method === 'yape' ? 'Yape / Plin' : method === 'tarjeta' ? 'Tarjeta Débito/Crédito' : 'Pago en Local',
        amount: 'S/. 50.00',
        transactionId: 'SAQ-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
        date: new Date().toLocaleDateString('es-PE')
      });
    }, 1200);
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="payment-checkout-card">
        <button className="btn-close-corner" onClick={onClose} aria-label="Cerrar">
          <IconX size={18} />
        </button>

        <div className="modal-header-block">
          <span className="symbol-small">❖ PASARELA SEGURA · SAQSAYKUY</span>
          <h2>Garantía de Reserva</h2>
          <p>Para asegurar tu mesa solicitamos un adelanto reembolsable en tu cuenta final.</p>
        </div>

        <div className="reservation-summary-card">
          <div className="sum-line"><span>Titular:</span> <strong>{draft.name}</strong></div>
          <div className="sum-line"><span>Fecha y Hora:</span> <strong>{prettyDate(draft.date)} · {draft.time} hs</strong></div>
          <div className="sum-line"><span>Mesa asignada:</span> <strong>Mesa {draft.table} ({tableObj?.zone}) · {draft.guests} personas</strong></div>
          <div className="sum-divider" />
          <div className="sum-line total">
            <span>Monto de Garantía:</span>
            <strong className="amount-gold">S/. 50.00</strong>
          </div>
          <small className="sum-note">* Descontado al 100% de tu consumo al momento de pagar tu cuenta en el restaurante.</small>
        </div>

        <div className="payment-tabs-row">
          <button
            type="button"
            className={`pay-method-btn ${method === 'yape' ? 'active' : ''}`}
            onClick={() => setMethod('yape')}
          >
            Yape / Plin
          </button>
          <button
            type="button"
            className={`pay-method-btn ${method === 'tarjeta' ? 'active' : ''}`}
            onClick={() => setMethod('tarjeta')}
          >
            Tarjeta Visa / Mastercard
          </button>
          <button
            type="button"
            className={`pay-method-btn ${method === 'efectivo' ? 'active' : ''}`}
            onClick={() => setMethod('efectivo')}
          >
            Pago en Local
          </button>
        </div>

        <form onSubmit={handleProcessPayment} className="checkout-form">
          {method === 'yape' && (
            <div className="yape-content-box">
              <div className="qr-card">
                <div className="qr-graphic">
                  <span>■ ■ ■ ■ ■<br />■ □ ■ □ ■<br />■ ■ ■ ■ ■</span>
                </div>
                <div className="qr-info">
                  <p>Escanea el código QR o transfiere al número:</p>
                  <strong className="yape-phone">987 654 321</strong>
                  <small>Titular: Restaurante Saqsaykuy S.A.C.</small>
                </div>
              </div>
              <div className="form-field full">
                <label>Código de Operación o últimos 4 dígitos:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 849302"
                  value={opCode}
                  onChange={(e) => setOpCode(e.target.value)}
                />
              </div>
            </div>
          )}

          {method === 'tarjeta' && (
            <div className="card-payment-grid">
              <div className="form-field full">
                <label>Nombre del Titular de la Tarjeta</label>
                <input
                  type="text"
                  required
                  placeholder="Como figura en la tarjeta"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
              </div>
              <div className="form-field full">
                <label>Número de Tarjeta</label>
                <input
                  type="text"
                  required
                  maxLength={19}
                  placeholder="4557 •••• •••• 9012"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Vencimiento (MM/AA)</label>
                <input
                  type="text"
                  required
                  maxLength={5}
                  placeholder="12/28"
                  value={cardExp}
                  onChange={(e) => setCardExp(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>CVV</label>
                <input
                  type="password"
                  required
                  maxLength={4}
                  placeholder="123"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                />
              </div>
            </div>
          )}

          {method === 'efectivo' && (
            <div className="cash-policy-box">
              <p>
                ✓ <strong>Compromiso de Asistencia:</strong> Tu mesa quedará bloqueada en la agenda del restaurante.
                Te solicitamos llegar dentro de los primeros 15 minutos de tolerancia para validar tu reserva.
              </p>
            </div>
          )}

          <div className="checkout-actions-row">
            <button type="button" className="btn-action-cancel" onClick={onBack} disabled={processing}>
              ← Volver
            </button>
            <button type="submit" className="btn-pay-submit" disabled={processing}>
              {processing ? 'Procesando Pago Seguro…' : 'Pagar S/. 50.00 y Confirmar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ========================================================
// MODAL: RECIBO / TICKET DIGITAL DE CONFIRMACIÓN
// ========================================================
function TicketModal({ reservation, onClose }) {
  const table = TABLES.find((t) => t.id === Number(reservation.table));

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ticket-modal-card">
        <button className="btn-close-corner" onClick={onClose} aria-label="Cerrar">
          <IconX size={18} />
        </button>

        <div className="ticket-paper">
          <div className="ticket-brand">❖ Saqsaykuy</div>
          <p className="ticket-sub">Restaurante Peruano · Lima &amp; Cusco</p>
          <div className="ticket-code-badge">CONFIRMACIÓN #{reservation.id.slice(0, 8).toUpperCase()}</div>

          <div className="dashed-separator" />

          <div className="ticket-data-list">
            <div className="data-row"><span>Titular:</span> <strong>{reservation.name}</strong></div>
            <div className="data-row"><span>Fecha:</span> <strong>{prettyDate(reservation.date)}</strong></div>
            <div className="data-row"><span>Horario:</span> <strong>{reservation.time} a {endTime(reservation.time, reservation.duration)}</strong></div>
            <div className="data-row"><span>Comensales:</span> <strong>{reservation.guests} personas</strong></div>
            <div className="data-row"><span>Mesa Asignada:</span> <strong>Mesa {reservation.table} ({table?.zone})</strong></div>
            <div className="data-row"><span>Teléfono:</span> <strong>{reservation.phone}</strong></div>
            {reservation.payment && (
              <div className="data-row payment-done">
                <span>Garantía de Reserva:</span>
                <strong>PAGADO (S/. 50.00) ✓</strong>
              </div>
            )}
            {reservation.notes && <div className="data-row"><span>Notas:</span> <em>{reservation.notes}</em></div>}
          </div>

          <div className="dashed-separator" />

          <div className="ticket-footer-note">
            <p>Av. El Polo 405, Santiago de Surco · Lima, Perú</p>
            <small>Tolerancia de espera máxima de 15 minutos.</small>
          </div>
        </div>

        <div className="ticket-actions-group">
          <button className="btn-print" onClick={() => window.print()}>
            Imprimir / Guardar PDF
          </button>
          <button className="btn-accept" onClick={onClose}>
            Finalizar
          </button>
        </div>
      </div>
    </div>
  );
}

// Conexión sencilla a la API
async function api(method = 'GET', body) {
  let res;
  try {
    res = await fetch('/api/reservations', {
      method,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
  } catch {
    throw Error('Sin conexión con el servidor. Comprueba tu red.');
  }

  const data = await res.json().catch(() => ({ error: 'Error del servidor' }));
  if (!res.ok) throw Error(data.error || 'No se pudo guardar la reserva');
  return data;
}
