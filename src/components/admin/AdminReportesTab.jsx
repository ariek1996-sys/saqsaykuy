'use client';
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { TURN_HOURS, WEEKLY_SALES_DATA, formatSoles } from '../../data/constants.js';
import {
  selectReservationsState,
  selectReportTurnoMetrics,
  setReportPeriod,
  setReportTurno
} from '../../store/reservationsSlice.js';
import { selectRestaurantSettings } from '../../store/operationsSlice.js';

export default function AdminReportesTab() {
  const dispatch = useDispatch();
  const { reportPeriod, reportTurno } = useSelector(selectReservationsState);
  const turnoMetrics = useSelector(selectReportTurnoMetrics);
  const settings = useSelector(selectRestaurantSettings);

  return (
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
            {[
              { id: 'hoy', label: 'Hoy' },
              { id: 'semana', label: 'Esta semana' },
              { id: 'mes', label: 'Este mes' }
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className={`period-pill-btn ${reportPeriod === p.id ? 'active' : ''}`}
                onClick={() => dispatch(setReportPeriod(p.id))}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-print-report"
            onClick={() => window.print()}
            title="Imprimir o exportar PDF"
          >
            🖨️ Exportar PDF
          </button>
        </div>
      </div>

      {/* CUADRÍCULA CON LOS REPORTES 1, 2 Y 3 */}
      <div className="reports-2x2-grid">
        {/* REPORTE 1: VENTAS DIARIAS Y TENDENCIA SEMANAL */}
        <div className="report-panel-card featured-wine">
          <div className="report-card-title-group">
            <div>
              <h3>1. Reporte de Ventas y Tendencia</h3>
              <p>Facturación acumulada diaria y comparativa semanal.</p>
            </div>
          </div>

          <div className="sales-total-block" style={{ marginBottom: 14 }}>
            <strong>
              {reportPeriod === 'hoy'
                ? 'S/ 3,248 hoy'
                : reportPeriod === 'semana'
                ? 'S/ 18,460 acumulados'
                : 'S/ 74,920 este mes'}
            </strong>
            <span className="kpi-growth green">↑ +12.5% de incremento</span>
          </div>

          <div className="bar-chart-visual" style={{ marginBottom: 16 }}>
            {WEEKLY_SALES_DATA.map((b, idx) => (
              <div
                key={idx}
                className="chart-bar-col"
                title={`${b.day}: S/ ${b.amount.toLocaleString('es-PE')}`}
              >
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
          </div>

          <span style={{ fontSize: 12, color: '#7b6d60', fontWeight: 600, display: 'block', marginBottom: 6 }}>
            Seleccionar Franja Horaria de Servicio:
          </span>
          <div className="turn-selector-strip">
            {TURN_HOURS.map((hr) => (
              <button
                key={hr}
                type="button"
                className={`btn-turn-filter ${reportTurno === hr ? 'active' : ''}`}
                onClick={() => dispatch(setReportTurno(hr))}
              >
                {hr} h
              </button>
            ))}
          </div>

          <div>
            <div className="capacity-banner-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Turno {reportTurno} h</strong>
                <span
                  style={{
                    fontWeight: 700,
                    color:
                      turnoMetrics.pct > 80
                        ? '#dc2626'
                        : turnoMetrics.pct > 50
                        ? '#d97706'
                        : '#16a34a'
                  }}
                >
                  {turnoMetrics.comensales} / {turnoMetrics.totalCap} comensales ({turnoMetrics.pct}% aforo)
                </span>
              </div>
              <div className="capacity-progress-line">
                <div
                  className="capacity-progress-fill"
                  style={{ width: `${Math.max(10, turnoMetrics.pct)}%` }}
                />
              </div>
              <small style={{ color: '#7b6d60', fontSize: 11.5 }}>
                {turnoMetrics.pct < 60
                  ? '🟢 Aforo óptimo: servicio fluido en cocina y barra'
                  : '🟡 Aforo alto: rotación continua'}
              </small>
            </div>

            <div className="table-status-breakdown-row">
              <div className="status-mini-box">
                <strong style={{ color: '#16a34a' }}>{turnoMetrics.freeTables}</strong>
                <span>Mesas Libres</span>
              </div>
              <div className="status-mini-box">
                <strong style={{ color: '#d97706' }}>{turnoMetrics.upcomingTables}</strong>
                <span>Próximas (&lt;45m)</span>
              </div>
              <div className="status-mini-box">
                <strong style={{ color: '#401824' }}>{turnoMetrics.occupiedTables}</strong>
                <span>Ocupadas</span>
              </div>
              {turnoMetrics.blockedTables > 0 && (
                <div className="status-mini-box">
                  <strong style={{ color: '#475569' }}>{turnoMetrics.blockedTables}</strong>
                  <span>Bloqueadas</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* REPORTE 3: TICKET PROMEDIO Y AUDITORÍA DE RESERVAS */}
        <div className="report-panel-card featured-blue" style={{ gridColumn: 'span 2' }}>
          <div className="report-card-title-group">
            <div>
              <h3>3. Reporte de Ticket Promedio y Auditoría</h3>
              <p>Rendimiento por mesa, garantías y efectividad de agenda.</p>
            </div>
          </div>

          <div className="audit-metrics-grid">
            <div className="audit-metric-tile">
              <small>Ticket Promedio x Comensal</small>
              <strong>S/ 58.00</strong>
              <span style={{ fontSize: 11, color: '#16a34a' }}>Consumo estimado</span>
            </div>
            <div className="audit-metric-tile">
              <small>Depósito Garantía x Reserva</small>
              <strong>{formatSoles(settings.depositAmount)}</strong>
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
        <span>Unidad Didáctica: Desarrollo Web Frontend en React</span>
      </footer>
    </div>
  );
}
