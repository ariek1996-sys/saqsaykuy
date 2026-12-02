'use client';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { TABLES, endTime, formatReservationCode } from '../../reservations.mjs';
import { prettyDate, formatSoles } from '../../data/constants.js';
import { selectRestaurantSettings } from '../../store/operationsSlice.js';
import ModalShell from '../ui/ModalShell.jsx';

export default function TicketModal({ reservation, onClose }) {
  const [copied, setCopied] = useState(false);
  const settings = useSelector(selectRestaurantSettings);
  const table = TABLES.find((t) => t.id === Number(reservation.table));
  const code = formatReservationCode(reservation.id);
  const paidAmount = reservation.payment?.amount || formatSoles(settings.depositAmount);

  function handleCopyCode() {
    try {
      navigator.clipboard?.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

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
        <div className="ticket-code-row">
          <div className="ticket-code-badge">CONFIRMACIÓN #{code}</div>
          <button
            type="button"
            className="btn-copy-code"
            onClick={handleCopyCode}
            title="Copiar número de reserva"
          >
            {copied ? '✓ Copiado' : 'Copiar'}
          </button>
        </div>
        <small className="ticket-code-help">
          Conserva este número de reserva para cancelar en línea si lo necesitas.
        </small>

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
              <strong>PAGADO ({paidAmount}) ✓</strong>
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
          <p>{settings.address}</p>
          <small>Tolerancia de espera máxima de {settings.toleranceMinutes} minutos.</small>
        </div>
      </div>
    </ModalShell>
  );
}
