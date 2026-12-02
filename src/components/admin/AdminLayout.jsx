'use client';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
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
import { useAuth, useUI } from '../../context/AppContext.jsx';
import { selectBlockedTables } from '../../store/reservationsSlice.js';
import { selectMenuStats } from '../../store/menuSlice.js';
import {
  selectOrderStats,
  selectRestaurantSettings
} from '../../store/operationsSlice.js';
import AdminResumenTab from './AdminResumenTab.jsx';
import AdminCartaTab from './AdminCartaTab.jsx';
import AdminReservasTab from './AdminReservasTab.jsx';
import AdminReportesTab from './AdminReportesTab.jsx';
import AdminPedidosTab from './AdminPedidosTab.jsx';
import AdminClientesTab from './AdminClientesTab.jsx';
import AdminConfigTab from './AdminConfigTab.jsx';

const CRUMB_MAP = {
  resumen: 'Resumen',
  carta: 'Gestión de carta',
  reservas: 'Reservas y Mesas',
  reportes: 'Reportes y Métricas',
  pedidos: 'Pedidos y Comandas',
  clientes: 'Clientes y CRM',
  configuracion: 'Configuración'
};

export default function AdminLayout() {
  const { logout } = useAuth();
  const { adminTab, setAdminTab, setView } = useUI();
  const orderStats = useSelector(selectOrderStats);
  const settings = useSelector(selectRestaurantSettings);
  const blockedTables = useSelector(selectBlockedTables);
  const menuStats = useSelector(selectMenuStats);
  const [bellOpen, setBellOpen] = useState(false);

  const crumbLabel = CRUMB_MAP[adminTab] || 'Resumen';
  const alertCount =
    (orderStats.kitchenCount > 0 ? 1 : 0) +
    (menuStats.outOfStockCount > 0 ? 1 : 0) +
    (blockedTables.length > 0 ? 1 : 0);

  return (
    <div className="admin-shell-layout">
      {/* BARRA LATERAL VINO BURDEOS */}
      <aside className="figma-admin-sidebar">
        <div className="sidebar-brand-box">
          <div className="sidebar-logo">
            <span className="logo-sparkle">
              <IconDiamondEmblem size={18} />
            </span>
            <span>{settings.name || 'Saqsaykuy'}</span>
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

          <button
            type="button"
            className={`menu-btn ${adminTab === 'pedidos' ? 'active' : ''}`}
            onClick={() => setAdminTab('pedidos')}
          >
            <span className="menu-icon"><IconReceipt size={17} /></span>
            <span>Pedidos</span>
            {orderStats.kitchenCount > 0 && (
              <span className="sidebar-count-pill">{orderStats.kitchenCount}</span>
            )}
          </button>

          <button
            type="button"
            className={`menu-btn ${adminTab === 'clientes' ? 'active' : ''}`}
            onClick={() => setAdminTab('clientes')}
          >
            <span className="menu-icon"><IconUsers size={17} /></span>
            <span>Clientes</span>
          </button>

          <button
            type="button"
            className={`menu-btn ${adminTab === 'configuracion' ? 'active' : ''}`}
            onClick={() => setAdminTab('configuracion')}
          >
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
            onClick={() => alert('Centro de ayuda Saqsaykuy: Soporte interno · Tel. ' + settings.phone)}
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
            <span>{settings.name || 'Saqsaykuy'}</span>
            <span className="sep">/</span>
            <span>Administración</span>
            <span className="sep">/</span>
            <strong className="crumb-active">{crumbLabel}</strong>
          </div>

          <div className="topbar-right-status">
            <span
              className={`open-badge ${settings.isOpen ? '' : 'is-closed'}`}
              title="Cambiar estado desde Configuración"
              onClick={() => setAdminTab('configuracion')}
              style={{ cursor: 'pointer' }}
            >
              <i className={`status-dot ${settings.isOpen ? 'green' : 'red'}`} />
              {settings.isOpen ? 'Restaurante abierto' : 'Restaurante cerrado'}
            </span>

            <div className="bell-dropdown-wrap">
              <button
                type="button"
                className="btn-bell-notice"
                title="Notificaciones operativas"
                onClick={() => setBellOpen((prev) => !prev)}
              >
                <IconBell size={16} />
                {alertCount > 0 && <span className="bell-badge-dot">{alertCount}</span>}
              </button>

              {bellOpen && (
                <div className="bell-popover-card">
                  <strong>Centro de alertas en vivo</strong>
                  <ul>
                    <li
                      onClick={() => {
                        setAdminTab('pedidos');
                        setBellOpen(false);
                      }}
                    >
                      🍽️ {orderStats.kitchenCount} pedido(s) en cola de cocina
                    </li>
                    <li
                      onClick={() => {
                        setAdminTab('carta');
                        setBellOpen(false);
                      }}
                    >
                      ⚠ {menuStats.outOfStockCount} producto(s) agotado(s) en carta
                    </li>
                    <li
                      onClick={() => {
                        setAdminTab('reservas');
                        setBellOpen(false);
                      }}
                    >
                      🔒 {blockedTables.length} mesa(s) bloqueada(s) actualmente
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="admin-canvas-body">
          {adminTab === 'resumen' && <AdminResumenTab />}
          {adminTab === 'carta' && <AdminCartaTab />}
          {adminTab === 'reservas' && <AdminReservasTab />}
          {adminTab === 'reportes' && <AdminReportesTab />}
          {adminTab === 'pedidos' && <AdminPedidosTab />}
          {adminTab === 'clientes' && <AdminClientesTab />}
          {adminTab === 'configuracion' && <AdminConfigTab />}
        </div>
      </div>
    </div>
  );
}
