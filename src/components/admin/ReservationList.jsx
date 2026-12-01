'use client';
import React from 'react';
import { TABLES, endTime } from '../../reservations.mjs';

/**
 * Componente Reutilizable Memoizado (React.memo): Lista de Reservas
 * Muestra las reservas ordenadas, cálculo de horario de desocupación y acciones.
 */
const ReservationList = React.memo(function ReservationList({
  reservations,
  onTicket,
  onEdit,
  onCancel
}) {
  if (!reservations.length) {
    return (
      <div className="empty-agenda">
        <p>No se encontraron reservas con los filtros seleccionados.</p>
      </div>
    );
  }

  return (
    <div className="table-responsive-wrap">
      <div className="agenda-grid-header">
        <span>Horario</span>
        <span>Cliente</span>
        <span>Comensales</span>
        <span>Mesa / Zona</span>
        <span>Teléfono</span>
        <span>Acciones</span>
      </div>
      {reservations.map((r) => {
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
            <span>
              Mesa {r.table} ({tObj?.zone})
            </span>
            <span>{r.phone}</span>
            <span className="row-actions">
              <button type="button" className="btn-action-small" onClick={() => onTicket(r)}>
                Recibo
              </button>
              {!isCancelled && (
                <>
                  <button type="button" className="btn-action-small edit" onClick={() => onEdit(r)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn-action-small cancel"
                    onClick={() => onCancel(r)}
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
  );
});

export default ReservationList;
