'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { TABLES, getTableStatus } from '../../reservations.mjs';
import { IconPlus, IconCalendar } from '../../admin_icons.jsx';
import { RESTAURANT_ZONES, TURN_HOURS, prettyDate } from '../../data/constants.js';
import {
  selectReservationsState,
  selectBlockedTables,
  selectActiveReservationsByDate,
  selectFilteredReservations,
  selectFloorCapacityMetrics,
  setSelectedDate,
  setReservationQuery,
  setStatusFilter,
  setTableTime,
  setTableZone,
  setFloorViewMode,
  cancelReservation,
  toggleTableBlock
} from '../../store/reservationsSlice.js';
import {
  selectHolidayForSelectedDate,
  selectUpcomingPeruHolidays
} from '../../store/externalApiSlice.js';
import { useUI, useModals } from '../../context/AppContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import InteractiveCalendar from './InteractiveCalendar.jsx';
import TableCard from './TableCard.jsx';
import ReservationList from './ReservationList.jsx';
import ModalShell from '../ui/ModalShell.jsx';

const BLOCK_REASON_PRESETS = [
  'Mantenimiento',
  'Evento privado',
  'Limpieza y montaje',
  'Reserva VIP directa',
  'Uso interno de salón'
];

export default function AdminReservasTab() {
  const dispatch = useDispatch();
  const {
    items: rows,
    selectedDate: date,
    query,
    statusFilter,
    tableTime,
    tableZone,
    floorViewMode
  } = useSelector(selectReservationsState);
  const blockedTables = useSelector(selectBlockedTables);
  const activeReservations = useSelector(selectActiveReservationsByDate);
  const filteredReservations = useSelector(selectFilteredReservations);
  const capacity = useSelector(selectFloorCapacityMetrics);
  const selectedHoliday = useSelector(selectHolidayForSelectedDate);
  const upcomingHolidays = useSelector(selectUpcomingPeruHolidays);

  const { showNotice } = useUI();
  const { openNewBooking, openEditBooking, openBookingForTable, setTicket } = useModals();

  // Estado del modal de bloqueo de mesa
  const [blockingTable, setBlockingTable] = useState(null);
  const [blockReason, setBlockReason] = useState('Mantenimiento');
  const [blockBusy, setBlockBusy] = useState(false);
  const [blockError, setBlockError] = useState('');

  // Búsqueda optimizada con debounce
  const [localQuery, setLocalQuery] = useState(query);
  const debouncedQuery = useDebounce(localQuery, 200);

  useEffect(() => {
    dispatch(setReservationQuery(debouncedQuery));
  }, [debouncedQuery, dispatch]);

  const handleDateChange = useCallback(
    (newDate) => {
      dispatch(setSelectedDate(newDate));
    },
    [dispatch]
  );

  const handleCancelReservation = useCallback(
    async (r) => {
      if (
        !window.confirm(
          `¿Confirmas la cancelación de la reserva de ${r.name} a las ${r.time} hs?`
        )
      ) {
        return;
      }
      const action = await dispatch(cancelReservation(r));
      if (cancelReservation.fulfilled.match(action)) {
        showNotice(`Reserva de ${r.name} cancelada. La mesa quedó disponible.`);
      } else {
        alert(action.payload || 'Error al cancelar.');
      }
    },
    [dispatch, showNotice]
  );

  const handleRequestBlock = useCallback((table) => {
    setBlockingTable(table);
    setBlockReason('Mantenimiento');
    setBlockError('');
  }, []);

  const handleConfirmBlock = async (e) => {
    e.preventDefault();
    if (!blockingTable) return;
    setBlockBusy(true);
    setBlockError('');
    try {
      const reason = blockReason.trim() || 'Bloqueada por administración';
      const action = await dispatch(
        toggleTableBlock({ table: blockingTable.id, blocked: true, reason })
      );
      if (toggleTableBlock.fulfilled.match(action)) {
        showNotice(`Mesa ${blockingTable.id} bloqueada (${reason}). No aceptará nuevas reservas.`);
        setBlockingTable(null);
      } else {
        setBlockError(action.payload || 'No se pudo bloquear la mesa.');
      }
    } finally {
      setBlockBusy(false);
    }
  };

  const handleUnblockTable = useCallback(
    async (table) => {
      const action = await dispatch(toggleTableBlock({ table: table.id, blocked: false }));
      if (toggleTableBlock.fulfilled.match(action)) {
        showNotice(`Mesa ${table.id} desbloqueada y disponible nuevamente.`);
      } else {
        alert(action.payload || 'No se pudo desbloquear la mesa.');
      }
    },
    [dispatch, showNotice]
  );

  const renderTable = (t) => {
    const statusInfo = getTableStatus(rows, t.id, date, tableTime, blockedTables);
    const res = statusInfo.reservation;
    const isSearchMatch = Boolean(
      query.trim() &&
        res &&
        (res.name.toLowerCase().includes(query.toLowerCase()) ||
          res.phone.includes(query) ||
          `mesa ${t.id}`.includes(query.toLowerCase()))
    );

    return (
      <TableCard
        key={t.id}
        table={t}
        statusInfo={statusInfo}
        tableTime={tableTime}
        isSearchMatch={isSearchMatch}
        onOpenTicket={setTicket}
        onOpenBooking={openBookingForTable}
        onEditReservation={openEditBooking}
        onCancelReservation={handleCancelReservation}
        onRequestBlock={handleRequestBlock}
        onUnblockTable={handleUnblockTable}
      />
    );
  };

  return (
    <div className="tab-reservas-content">
      <div className="carta-header-row">
        <div>
          <h2>Agenda de Reservas y Plano de Mesas</h2>
          <p className="greeting-sub">Control de aforo en vivo sin solapamientos de horario.</p>
        </div>
        <div className="carta-header-btns">
          <button type="button" className="btn-primary-wine" onClick={openNewBooking}>
            <IconPlus size={14} />
            <span>Asignar Reserva Manual</span>
          </button>
        </div>
      </div>

      {/* COMPONENTE REUTILIZABLE 1: CALENDARIO INTERACTIVO CON DETECCIÓN DE FERIADOS DEL PERÚ */}
      <InteractiveCalendar
        date={date}
        onDateChange={handleDateChange}
        activeCount={activeReservations.length}
        formattedDate={prettyDate(date)}
        selectedHoliday={selectedHoliday}
        nextHoliday={upcomingHolidays[0] || null}
      />

      {/* SELECTORES DE TURNO Y ZONA */}
      <div className="interactive-floor-toolbar">
        <div className="floor-toolbar-left">
          <span className="toolbar-label">
            <IconCalendar size={14} /> Turno / Hora:
          </span>
          <div className="hour-pills-row">
            {TURN_HOURS.map((h) => (
              <button
                key={h}
                type="button"
                className={`hour-pill ${tableTime === h ? 'active' : ''}`}
                onClick={() => dispatch(setTableTime(h))}
              >
                {h}
              </button>
            ))}
          </div>
          <input
            type="time"
            value={tableTime}
            step="900"
            onChange={(e) => dispatch(setTableTime(e.target.value))}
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
                onClick={() => dispatch(setTableZone(z.key))}
              >
                {z.label}
              </button>
            ))}
          </div>

          <div className="view-mode-toggle">
            <button
              type="button"
              className={`btn-mode-pill ${floorViewMode === 'zones' ? 'active' : ''}`}
              onClick={() => dispatch(setFloorViewMode('zones'))}
            >
              Plano por Salones
            </button>
            <button
              type="button"
              className={`btn-mode-pill ${floorViewMode === 'grid' ? 'active' : ''}`}
              onClick={() => dispatch(setFloorViewMode('grid'))}
            >
              Cuadrícula
            </button>
          </div>
        </div>
      </div>

      {/* MÉTRICAS DE AFORO EN VIVO */}
      <div className="floor-capacity-strip">
        <div className="capacity-badge free">
          <span className="pulse-dot green" />
          <span>
            <strong>{capacity.freeCount}</strong> Libres
          </span>
        </div>
        {capacity.upcCount > 0 && (
          <div className="capacity-badge upcoming">
            <span className="pulse-dot amber" />
            <span>
              <strong>{capacity.upcCount}</strong> Por ingresar
            </span>
          </div>
        )}
        <div className="capacity-badge busy">
          <span className="pulse-dot wine" />
          <span>
            <strong>{capacity.occCount}</strong> Ocupadas
          </span>
        </div>
        {capacity.blockedCount > 0 && (
          <div className="capacity-badge blocked">
            <span className="pulse-dot slate" />
            <span>
              <strong>{capacity.blockedCount}</strong>{' '}
              {capacity.blockedCount === 1 ? 'Bloqueada' : 'Bloqueadas'}
            </span>
          </div>
        )}
        <div className="capacity-progress-group">
          <div className="capacity-progress-track">
            <div className="capacity-progress-fill" style={{ width: `${capacity.pct}%` }} />
          </div>
          <span className="capacity-meta">
            Aforo en turno: <strong>{capacity.occSeats} / {capacity.totalSeats} personas</strong> ({capacity.pct}%)
          </span>
        </div>
      </div>

      {/* PLANO DE MESAS INTERACTIVO */}
      {floorViewMode === 'zones' ? (
        <div className="floor-zones-container">
          {RESTAURANT_ZONES.filter((z) => tableZone === 'all' || z.id === tableZone).map((zone) => {
            const zTables = TABLES.filter((t) => t.zone === zone.name);
            const zOcc = zTables.filter(
              (t) => getTableStatus(rows, t.id, date, tableTime, blockedTables).status === 'occupied'
            ).length;
            const zBlk = zTables.filter(
              (t) => getTableStatus(rows, t.id, date, tableTime, blockedTables).status === 'blocked'
            ).length;
            return (
              <div key={zone.id} className={`floor-zone-room zone-${zone.id}`}>
                <div className="zone-room-header">
                  <div className="z-room-title">
                    <span className="z-room-badge">{zone.icon}</span>
                    <div>
                      <h3>{zone.title}</h3>
                      <small>
                        {zone.desc} · {zOcc}/{zTables.length} ocupadas
                        {zBlk > 0 ? ` · ${zBlk} bloqueada${zBlk > 1 ? 's' : ''}` : ''}
                      </small>
                    </div>
                  </div>
                  <span className="z-room-cap">
                    {zTables.reduce((acc, t) => acc + t.seats, 0)} comensales máx
                  </span>
                </div>
                <div className="zone-tables-layout">{zTables.map(renderTable)}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="interactive-floor-grid">
          {TABLES.filter(
            (t) => tableZone === 'all' || t.zone.toLowerCase().includes(tableZone)
          ).map(renderTable)}
        </div>
      )}

      {/* TABLA DE RESERVAS */}
      <div className="admin-reservations-box">
        <div className="res-box-toolbar">
          <div className="filter-pill-group">
            <button
              type="button"
              className={statusFilter === 'confirmed' ? 'active' : ''}
              onClick={() => dispatch(setStatusFilter('confirmed'))}
            >
              Confirmadas ({activeReservations.length})
            </button>
            <button
              type="button"
              className={statusFilter === 'all' ? 'active' : ''}
              onClick={() => dispatch(setStatusFilter('all'))}
            >
              Historial Completo
            </button>
          </div>
          <input
            type="search"
            placeholder="Buscar por cliente o teléfono…"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            className="search-field"
          />
        </div>

        <ReservationList
          reservations={filteredReservations}
          onTicket={setTicket}
          onEdit={openEditBooking}
          onCancel={handleCancelReservation}
        />
      </div>

      {/* MODAL PARA BLOQUEAR MESA CON MOTIVO */}
      {blockingTable && (
        <ModalShell
          onClose={() => !blockBusy && setBlockingTable(null)}
          cardClassName="block-modal-card"
          eyebrow="❖ CONTROL DE SALÓN · SAQSAYKUY"
          title={`Bloquear Mesa ${blockingTable.id}`}
          subtitle={`${blockingTable.zone} · Capacidad ${blockingTable.seats} personas. Mientras permanezca bloqueada no aparecerá disponible para reservas.`}
        >
          <form onSubmit={handleConfirmBlock} className="block-table-form">
            <div className="form-field full">
              <label>Motivo rápido</label>
              <div className="block-reason-chips">
                {BLOCK_REASON_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`reason-chip-btn ${blockReason === preset ? 'active' : ''}`}
                    onClick={() => setBlockReason(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field full">
              <label htmlFor="table-block-reason">Detalle del bloqueo</label>
              <input
                id="table-block-reason"
                type="text"
                required
                maxLength={120}
                placeholder="Ej. Mantenimiento, evento privado, reserva VIP…"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                autoFocus
              />
            </div>

            {blockError && <div className="error-alert">{blockError}</div>}

            <div className="modal-footer-actions full">
              <button
                type="button"
                className="btn-action-cancel"
                onClick={() => setBlockingTable(null)}
                disabled={blockBusy}
              >
                Cancelar
              </button>
              <button type="submit" className="btn-block-confirm" disabled={blockBusy}>
                {blockBusy ? 'Bloqueando…' : `🔒 Bloquear Mesa ${blockingTable.id}`}
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}
