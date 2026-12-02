'use client';
import React from 'react';
import { endTime } from '../../reservations.mjs';

/**
 * Componente Reutilizable Memoizado (React.memo): Tarjeta de Mesa Interactiva
 * Evita re-renders de mesas cuyo estado no cambió durante sondeos o filtrados.
 */
const TableCard = React.memo(function TableCard({
  table,
  statusInfo,
  tableTime,
  isSearchMatch,
  onOpenTicket,
  onOpenBooking,
  onEditReservation,
  onCancelReservation,
  onRequestBlock,
  onUnblockTable
}) {
  const isBlocked = statusInfo.status === 'blocked';
  const isOcc = statusInfo.status === 'occupied';
  const isUpc = statusInfo.status === 'upcoming';
  const res = statusInfo.reservation;
  const block = statusInfo.block;
  const pipState = isBlocked ? 'blocked' : isOcc ? 'busy' : isUpc ? 'upc' : 'free';

  return (
    <div
      className={`table-card-interactive ${
        isBlocked ? 'is-blocked' : isOcc ? 'is-occupied' : isUpc ? 'is-upcoming' : 'is-free'
      } ${isSearchMatch ? 'is-search-match' : ''}`}
      onClick={() => {
        if (isBlocked) return;
        if (isOcc && res) {
          onOpenTicket(res);
        } else {
          onOpenBooking(table.id, tableTime, table.seats);
        }
      }}
    >
      <div className="t-card-top">
        <div className="t-card-title-group">
          <span className="t-card-num">Mesa {table.id}</span>
          <span className="t-card-zone">{table.zone}</span>
          {isSearchMatch && <span className="search-match-tag">★ Coincide</span>}
        </div>
        <span
          className={`t-live-pill ${
            isBlocked ? 'pill-blocked' : isOcc ? 'pill-busy' : isUpc ? 'pill-upc' : 'pill-free'
          }`}
        >
          <i className="live-dot" />
          {isBlocked ? '🔒 Bloqueada' : isOcc ? 'Ocupada' : isUpc ? 'Próxima' : 'Disponible'}
        </span>
      </div>

      {/* ESQUEMA ARQUITECTÓNICO FÍSICO DE LA MESA */}
      <div className={`table-blueprint-visual shape-${table.shape} ${isBlocked ? 'is-blocked-visual' : ''}`}>
        <div className="chairs-tier top">
          {Array.from({ length: table.shape === 'square' ? 1 : Math.ceil(table.seats / 2) }).map((_, i) => (
            <span key={`top-${i}`} className={`chair-pip ${pipState}`} />
          ))}
        </div>

        <div className="table-center-row">
          {table.shape === 'square' && (
            <span className={`chair-pip side left ${pipState}`} />
          )}
          <div className={`table-surface-shape ${table.shape} ${isBlocked ? 'surface-blocked' : ''}`}>
            <span className="surface-id">{isBlocked ? `🔒 M${table.id}` : `M${table.id}`}</span>
            <span className="surface-cap">{table.seats} personas</span>
            <small className="surface-min">{isBlocked ? 'Fuera de servicio' : `min. ${table.minGuests}p`}</small>
          </div>
          {table.shape === 'square' && (
            <span className={`chair-pip side right ${pipState}`} />
          )}
        </div>

        <div className="chairs-tier bottom">
          {Array.from({ length: table.shape === 'square' ? 1 : Math.floor(table.seats / 2) }).map((_, i) => (
            <span key={`bot-${i}`} className={`chair-pip ${pipState}`} />
          ))}
        </div>
      </div>

      {/* DETALLES DINÁMICOS Y ACCIONES DIRECTAS */}
      <div className="t-card-bottom">
        {isBlocked ? (
          <div className="card-client-meta blocked" onClick={(e) => e.stopPropagation()}>
            <div className="client-data">
              <strong className="c-name">{block?.reason || 'Bloqueada por administración'}</strong>
              <small className="c-time">
                {res
                  ? `⚠ Reserva previa: ${res.name} (${res.time})`
                  : 'Oculta para reservas en línea'}
              </small>
            </div>
            <div className="t-btn-pair">
              <button
                type="button"
                className="btn-t-action-pill unlock"
                onClick={() => onUnblockTable?.(table)}
              >
                🔓 Desbloquear
              </button>
            </div>
          </div>
        ) : isOcc && res ? (
          <div className="card-client-meta">
            <div className="client-data">
              <strong className="c-name">{res.name}</strong>
              <small className="c-time">
                {res.time} – {endTime(res.time, res.duration)} · {res.guests}p
              </small>
            </div>
            <div className="t-btn-pair" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="btn-t-action-pill" onClick={() => onOpenTicket(res)}>
                Recibo
              </button>
              <button
                type="button"
                className="btn-t-action-pill edit"
                onClick={() => onEditReservation(res)}
              >
                Editar
              </button>
              <button
                type="button"
                className="btn-t-action-pill release"
                title="Liberar mesa"
                onClick={() => onCancelReservation(res)}
              >
                Liberar
              </button>
              <button
                type="button"
                className="btn-t-action-pill lock"
                title="Bloquear mesa"
                onClick={() => onRequestBlock?.(table)}
              >
                🔒
              </button>
            </div>
          </div>
        ) : isUpc && res ? (
          <div className="card-client-meta upcoming">
            <div className="client-data">
              <strong className="c-name">{res.name}</strong>
              <small className="c-time">
                Inicia {res.time} · {res.guests}p
              </small>
            </div>
            <div className="t-btn-pair" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="btn-t-action-pill" onClick={() => onOpenTicket(res)}>
                Recibo
              </button>
              <button
                type="button"
                className="btn-t-action-pill edit"
                onClick={() => onEditReservation(res)}
              >
                Editar
              </button>
              <button
                type="button"
                className="btn-t-action-pill lock"
                title="Bloquear mesa"
                onClick={() => onRequestBlock?.(table)}
              >
                🔒
              </button>
            </div>
          </div>
        ) : (
          <div className="card-free-prompt">
            <span className="free-label">Disponible a las {tableTime}</span>
            <div className="free-actions-pair" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="btn-t-action-pill lock"
                title="Bloquear mesa temporalmente"
                onClick={() => onRequestBlock?.(table)}
              >
                🔒 Bloquear
              </button>
              <button
                type="button"
                className="btn-assign-floor-link"
                onClick={() => onOpenBooking(table.id, tableTime, table.seats)}
              >
                + Asignar mesa
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export default TableCard;
