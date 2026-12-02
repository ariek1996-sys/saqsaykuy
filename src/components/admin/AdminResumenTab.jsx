'use client';
import React from 'react';
import { useSelector } from 'react-redux';
import {
  IconCalendar,
  IconTrendingUp,
  IconCalendarCheck,
  IconCreditCard,
  IconPlateDish,
  IconArrowUpRight,
  IconAlertCircle
} from '../../admin_icons.jsx';
import { WEEKLY_SALES_DATA } from '../../data/constants.js';
import { selectActiveReservationsByDate } from '../../store/reservationsSlice.js';
import { selectAllProducts, selectMenuStats } from '../../store/menuSlice.js';
import { useUI } from '../../context/AppContext.jsx';
import KpiCard from '../ui/KpiCard.jsx';
import HolidayNoticeCard from '../ui/HolidayNoticeCard.jsx';

export default function AdminResumenTab() {
  const activeReservations = useSelector(selectActiveReservationsByDate);
  const products = useSelector(selectAllProducts);
  const { total, availableCount, outOfStockCount } = useSelector(selectMenuStats);
  const { setAdminTab } = useUI();

  const kpis = [
    {
      title: 'Ventas de hoy',
      icon: <IconTrendingUp size={16} />,
      value: 'S/ 3,248',
      note: '↑ 12.5% vs. ayer',
      noteClassName: 'kpi-growth green'
    },
    {
      title: 'Reservas de hoy',
      icon: <IconCalendarCheck size={16} />,
      value: activeReservations.length || 24,
      note: '↑ +4 vs. ayer',
      noteClassName: 'kpi-growth green'
    },
    {
      title: 'Ticket promedio',
      icon: <IconCreditCard size={16} />,
      value: 'S/ 58',
      note: '↑ 8.2% vs. ayer',
      noteClassName: 'kpi-growth green'
    },
    {
      title: 'Productos en carta',
      icon: <IconPlateDish size={16} />,
      value: total,
      note: `${availableCount} disponibles · ${outOfStockCount} agotado`,
      noteClassName: 'kpi-sub-stock'
    }
  ];

  return (
    <div className="tab-resumen-content">
      <div className="greeting-header">
        <div>
          <h2>Buen día, Admin</h2>
          <p className="greeting-sub">Así va Saqsaykuy hoy. Cada detalle cuenta para recibir mejor.</p>
        </div>
        <div className="date-badge-pill">
          <span>
            Hoy,{' '}
            {new Intl.DateTimeFormat('es-PE', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            }).format(new Date())}
          </span>
          <span className="cal-ico">
            <IconCalendar size={13} />
          </span>
        </div>
      </div>

      {/* 4 CARDS KPIS SUPERIORES */}
      <div className="kpi-cards-grid">
        {kpis.map((k, i) => (
          <KpiCard key={i} {...k} />
        ))}
      </div>

      {/* PANEL DE PRÓXIMOS FERIADOS DEL PERÚ (NAGER.DATE API VIA AXIOS + ABORTCONTROLLER + RETRY) */}
      <HolidayNoticeCard />

      {/* FILA MEDIA: GRÁFICO DE VENTAS + FAVORITOS DE HOY */}
      <div className="middle-dashboard-grid">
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

          <div className="bar-chart-visual">
            {WEEKLY_SALES_DATA.map((b, idx) => (
              <div key={idx} className="chart-bar-col">
                <div className="bar-track">
                  <div
                    className={`bar-fill ${b.gold ? 'bar-gold' : 'bar-wine'}`}
                    style={{ height: b.h }}
                    title={`${b.day}: S/ ${b.amount.toLocaleString('es-PE')} (${b.val}%)`}
                  />
                </div>
                <span className="bar-day-label">{b.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-card favorites-card">
          <div className="card-header-flex">
            <div>
              <h3>Los favoritos de hoy</h3>
              <small className="sub-muted">Lo que más disfrutan nuestros invitados</small>
            </div>
          </div>

          <div className="fav-items-list">
            {[...products]
              .sort((a, b) => (b.orders || 0) - (a.orders || 0))
              .slice(0, 4)
              .map((fav) => (
                <div key={fav.id} className="fav-item-row">
                  <img src={fav.image} alt={fav.name} className="fav-thumb" loading="lazy" />
                  <div className="fav-text">
                    <strong>{fav.name}</strong>
                    <small>{fav.orders} pedidos</small>
                  </div>
                  <span className="fav-price">S/ {fav.sales || fav.price * fav.orders}</span>
                </div>
              ))}
          </div>

          <button type="button" className="btn-card-link" onClick={() => setAdminTab('carta')}>
            Ver gestión de carta <IconArrowUpRight size={13} />
          </button>
        </div>
      </div>

      {/* FILA INFERIOR: PRÓXIMAS RESERVAS + PARA TENER EN CUENTA */}
      <div className="bottom-dashboard-grid">
        <div className="dashboard-card next-res-card">
          <div className="card-header-flex">
            <h3>Próximas reservas</h3>
            <button
              type="button"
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
                <span className="col-time">
                  <strong>{item.time}</strong>
                </span>
                <span>{item.name}</span>
                <span>{item.guests}</span>
                <span>{item.table}</span>
                <span>
                  <span className={`status-pill ${item.status}`}>{item.tag}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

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

          <button type="button" className="btn-card-link" onClick={() => setAdminTab('carta')}>
            Gestionar disponibilidad <IconArrowUpRight size={13} />
          </button>
        </div>
      </div>

      <footer className="admin-canvas-footer">
        <span>Actualizado hoy · Hora de Lima</span>
        <span>Hecho con el corazón, gestionado con cuidado.</span>
      </footer>
    </div>
  );
}
