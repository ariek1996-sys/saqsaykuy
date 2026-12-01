'use client';
import React from 'react';
import {
  IconDashboard,
  IconUtensils,
  IconCalendar,
  IconReport,
  IconReceipt,
  IconUsers,
  IconSettings,
  IconExternalLink,
  IconHelpCircle,
  IconLogout,
  IconBell,
  IconDiamondEmblem
} from '../../admin_icons.jsx';
import { useAuth, useUI, useCurrency } from '../../context/AppContext.jsx';
import AdminResumenTab from './AdminResumenTab.jsx';
import AdminCartaTab from './AdminCartaTab.jsx';
import AdminReservasTab from './AdminReservasTab.jsx';
import AdminReportesTab from './AdminReportesTab.jsx';

export default function AdminLayout() {
  const { logout } = useAuth();
  const { adminTab, setAdminTab, setView } = useUI();
  const { currency, toggleCurrency } = useCurrency();

  const crumbLabel =
    adminTab === 'resumen'
      ? 'Resumen'
      : adminTab === 'carta'
      ? 'Gestión de carta'
      : adminTab === 'reservas'
      ? 'Reservas y Mesas'
      : 'Reportes y Métricas';

  return (
    <div className="admin-shell-layout">
      {/* BARRA LATERAL VINO BURDEOS */}
      <aside className="figma-admin-sidebar">
        <div className="sidebar-brand-box">
          <div className="sidebar-logo">
            <span className="logo-sparkle">
              <IconDiamondEmblem size={18} />
            </span>
            <span>Saqsaykuy</span>
          </div>
          <span className="sidebar-section-title">ADMINISTRACIÓN</span>
        </div>

        <nav className="sidebar-menu-list">
          <button
            type="button"
            className={`menu-btn ${adminTab === 'resumen' ? 'active' : ''}`}
            onClick={() => setAdminTab('resumen')}
          >
            <span className="menu-icon"><IconDashboard size={17} /></span>
            <span>Resumen</span>
          </button>

          <button
            type="button"
            className={`menu-btn ${adminTab === 'carta' ? 'active' : ''}`}
            onClick={() => setAdminTab('carta')}
          >
            <span className="menu-icon"><IconUtensils size={17} /></span>
            <span>Gestión de carta</span>
          </button>

          <button
            type="button"
            className={`menu-btn ${adminTab === 'reservas' ? 'active' : ''}`}
            onClick={() => setAdminTab('reservas')}
          >
            <span className="menu-icon"><IconCalendar size={17} /></span>
            <span>Reservas y Mesas</span>
          </button>

          <button
            type="button"
            className={`menu-btn ${adminTab === 'reportes' ? 'active' : ''}`}
            onClick={() => setAdminTab('reportes')}
          >
            <span className="menu-icon"><IconReport size={17} /></span>
            <span>Reportes</span>
          </button>

          <button type="button" className="menu-btn disabled-btn" title="Módulo próximo">
            <span className="menu-icon"><IconReceipt size={17} /></span>
            <span>Pedidos</span>
          </button>

          <button type="button" className="menu-btn disabled-btn" title="Módulo próximo">
            <span className="menu-icon"><IconUsers size={17} /></span>
            <span>Clientes</span>
          </button>

          <button type="button" className="menu-btn disabled-btn" title="Módulo próximo">
            <span className="menu-icon"><IconSettings size={17} /></span>
            <span>Configuración</span>
          </button>
        </nav>

        <div className="sidebar-bottom-actions">
          <button type="button" className="btn-sidebar-link" onClick={() => setView('web')}>
            <IconExternalLink size={15} />
            <span>Ver sitio web</span>
          </button>
          <button
            type="button"
            className="btn-sidebar-link"
            onClick={() => alert('Centro de ayuda Saqsaykuy: Soporte interno')}
          >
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

          <button type="button" className="btn-sidebar-logout" onClick={logout}>
            <IconLogout size={14} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL DEL PANEL */}
      <div className="admin-main-canvas">
        <header className="admin-canvas-topbar">
          <div className="breadcrumb-path">
            <span>Saqsaykuy</span>
            <span className="sep">/</span>
            <span>Administración</span>
            <span className="sep">/</span>
            <strong className="crumb-active">{crumbLabel}</strong>
          </div>

          <div className="topbar-right-status">
            <button
              type="button"
              className="btn-admin-currency-chip"
              onClick={toggleCurrency}
              title="Cambiar moneda global (Context API)"
            >
              💱 {currency}
            </button>
            <span className="open-badge">
              <i className="status-dot green" /> Restaurante abierto
            </span>
            <button type="button" className="btn-bell-notice" title="Notificaciones">
              <IconBell size={16} />
            </button>
          </div>
        </header>

        <div className="admin-canvas-body">
          {adminTab === 'resumen' && <AdminResumenTab />}
          {adminTab === 'carta' && <AdminCartaTab />}
          {adminTab === 'reservas' && <AdminReservasTab />}
          {adminTab === 'reportes' && <AdminReportesTab />}
        </div>
      </div>
    </div>
  );
}
