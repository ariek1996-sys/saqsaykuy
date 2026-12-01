'use client';
import React from 'react';
import { TABLES, endTime } from '../../reservations.mjs';
import { prettyDate, DEPOSIT_AMOUNT_PEN } from '../../data/constants.js';
import { useCurrency } from '../../context/AppContext.jsx';
import ModalShell from '../ui/ModalShell.jsx';

export default function TicketModal({ reservation, onClose }) {
  const { formatPrice } = useCurrency();
  const table = TABLES.find((t) => t.id === Number(reservation.table));

  return (
    <ModalShell
      onClose={onClose}
      cardClassName="ticket-modal-card"
      footer={
        <div className="ticket-actions-group">
          <button type="button" className="btn-print" onClick={() => window.print()}>
            Imprimir / Guardar PDF
          </button>
          <button type="button" className="btn-accept" onClick={onClose}>
            Finalizar
          </button>
        </div>
      }
    >
      <div className="ticket-paper">
        <div className="ticket-brand">❖ Saqsaykuy</div>
        <p className="ticket-sub">Restaurante Peruano · Lima &amp; Cusco</p>
        <div className="ticket-code-badge">
          CONFIRMACIÓN #{reservation.id.slice(0, 8).toUpperCase()}
        </div>

        <div className="dashed-separator" />

        <div className="ticket-data-list">
          <div className="data-row">
            <span>Titular:</span> <strong>{reservation.name}</strong>
          </div>
          <div className="data-row">
            <span>Fecha:</span> <strong>{prettyDate(reservation.date)}</strong>
          </div>
          <div className="data-row">
            <span>Horario:</span>{' '}
            <strong>
              {reservation.time} a {endTime(reservation.time, reservation.duration)}
            </strong>
          </div>
          <div className="data-row">
            <span>Comensales:</span> <strong>{reservation.guests} personas</strong>
          </div>
          <div className="data-row">
            <span>Mesa Asignada:</span>{' '}
            <strong>
              Mesa {reservation.table} ({table?.zone})
            </strong>
          </div>
          <div className="data-row">
            <span>Teléfono:</span> <strong>{reservation.phone}</strong>
          </div>
          {reservation.payment && (
            <div className="data-row payment-done">
              <span>Garantía de Reserva:</span>
              <strong>PAGADO ({reservation.payment.amount || formatPrice(DEPOSIT_AMOUNT_PEN)}) ✓</strong>
            </div>
          )}
          {reservation.notes && (
            <div className="data-row">
              <span>Notas:</span> <em>{reservation.notes}</em>
            </div>
          )}
        </div>

        <div className="dashed-separator" />

        <div className="ticket-footer-note">
          <p>Av. El Polo 405, Santiago de Surco · Lima, Perú</p>
          <small>Tolerancia de espera máxima de 15 minutos.</small>
        </div>
      </div>
    </ModalShell>
  );
}
