'use client';
import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  TABLES,
  endTime,
  formatReservationCode,
  findReservationByCode
} from '../../reservations.mjs';
import { prettyDate } from '../../data/constants.js';
import {
  selectAllReservations,
  fetchReservations,
  cancelReservation
} from '../../store/reservationsSlice.js';
import { useUI } from '../../context/AppContext.jsx';
import ModalShell from '../ui/ModalShell.jsx';

export default function CancelReservationModal({ onClose }) {
  const dispatch = useDispatch();
  const rows = useSelector(selectAllReservations);
  const { showNotice } = useUI();

  const [codeInput, setCodeInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');
  const [found, setFound] = useState(null);
  const [cancelledRow, setCancelledRow] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    setError('');
    setSearching(true);

    try {
      let latestRows = rows;
      const syncAction = await dispatch(fetchReservations());
      if (fetchReservations.fulfilled.match(syncAction)) {
        const synced = Array.isArray(syncAction.payload)
          ? syncAction.payload
          : syncAction.payload?.rows;
        if (Array.isArray(synced)) {
          latestRows = synced;
        }
      }

      const result = findReservationByCode(latestRows, codeInput);
      if (!result.reservation) {
        setFound(null);
        setError(result.error);
        return;
      }

      setFound(result.reservation);
    } finally {
      setSearching(false);
    }
  }

  async function handleConfirmCancel() {
    if (!found || found.status !== 'confirmed') return;
    setCancelling(true);
    setError('');

    try {
      const action = await dispatch(cancelReservation(found));
      if (!cancelReservation.fulfilled.match(action)) {
        setError(action.payload || 'No se pudo cancelar la reserva. Intenta nuevamente.');
        return;
      }
      const updated = action.payload || { ...found, status: 'cancelled' };
      setCancelledRow(updated);
      showNotice(
        `Reserva #${formatReservationCode(updated.id)} cancelada correctamente. La Mesa ${updated.table} quedó disponible.`
      );
    } finally {
      setCancelling(false);
    }
  }

  function handleReset() {
    setFound(null);
    setCancelledRow(null);
    setError('');
  }

  const activeRow = cancelledRow || found;
  const tableObj = activeRow
    ? TABLES.find((t) => t.id === Number(activeRow.table))
    : null;
  const displayCode = activeRow ? formatReservationCode(activeRow.id) : '';

  return (
    <ModalShell
      onClose={onClose}
      cardClassName="cancel-modal-card"
      eyebrow="❖ SAQSAYKUY · GESTIÓN DE RESERVA"
      title={
        cancelledRow
          ? 'Reserva Cancelada'
          : found
          ? 'Confirmar Cancelación'
          : 'Cancelar mi Reserva'
      }
      subtitle={
        cancelledRow
          ? 'Tu solicitud fue procesada y la mesa volvió a quedar disponible.'
          : found
          ? 'Verifica los datos de tu reserva antes de confirmar la cancelación.'
          : 'Ingresa el número de reserva que figura en tu ticket de confirmación.'
      }
    >
      {/* PASO 3: CONFIRMACIÓN COMPLETADA */}
      {cancelledRow ? (
        <div className="cancel-success-box">
          <div className="cancel-success-icon" aria-hidden="true">
            ✓
          </div>
          <h3>Reserva #{displayCode} cancelada</h3>
          <p>
            Hemos liberado la <strong>Mesa {cancelledRow.table} ({tableObj?.zone})</strong> correspondiente al{' '}
            <strong>{prettyDate(cancelledRow.date)}</strong> de{' '}
            <strong>
              {cancelledRow.time} a {endTime(cancelledRow.time, cancelledRow.duration)} hs
            </strong>
            .
          </p>
          <small>
            El registro permanece en nuestro historial como <strong>Cancelada</strong> para tu respaldo.
          </small>
          <div className="modal-footer-actions full" style={{ marginTop: 18 }}>
            <button type="button" className="btn-action-confirm" onClick={onClose}>
              Finalizar
            </button>
          </div>
        </div>
      ) : found ? (
        /* PASO 2: DETALLE Y CONFIRMACIÓN */
        <div className="cancel-preview-step">
          <div className="reservation-summary-card">
            <div className="sum-line">
              <span>N° de Reserva:</span>
              <strong className="cancel-code-mono">#{displayCode}</strong>
            </div>
            <div className="sum-line">
              <span>Estado actual:</span>
              <span
                className={`cancel-status-pill ${
                  found.status === 'confirmed' ? 'is-confirmed' : 'is-cancelled'
                }`}
              >
                {found.status === 'confirmed' ? 'Confirmada' : 'Ya cancelada'}
              </span>
            </div>
            <div className="sum-divider" />
            <div className="sum-line">
              <span>Titular:</span> <strong>{found.name}</strong>
            </div>
            <div className="sum-line">
              <span>Fecha y Hora:</span>{' '}
              <strong>
                {prettyDate(found.date)} · {found.time} – {endTime(found.time, found.duration)} hs
              </strong>
            </div>
            <div className="sum-line">
              <span>Mesa asignada:</span>{' '}
              <strong>
                Mesa {found.table} ({tableObj?.zone}) · {found.guests}{' '}
                {Number(found.guests) === 1 ? 'persona' : 'personas'}
              </strong>
            </div>
            {found.notes && (
              <div className="sum-line">
                <span>Notas:</span> <em>{found.notes}</em>
              </div>
            )}
          </div>

          {found.status === 'confirmed' ? (
            <div className="cancel-policy-warning" role="note">
              ⚠ Al confirmar, esta reserva pasará a estado <strong>Cancelada</strong> y tu mesa quedará liberada inmediatamente para otros comensales.
            </div>
          ) : (
            <div className="cancel-already-notice" role="status">
              Esta reserva ya fue cancelada anteriormente. No se requiere ninguna acción adicional.
            </div>
          )}

          {error && <div className="error-alert">{error}</div>}

          <div className="checkout-actions-row">
            <button
              type="button"
              className="btn-action-cancel"
              onClick={handleReset}
              disabled={cancelling}
            >
              ← Buscar otro código
            </button>
            {found.status === 'confirmed' ? (
              <button
                type="button"
                className="btn-danger-cancel"
                onClick={handleConfirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelando reserva…' : 'Confirmar Cancelación'}
              </button>
            ) : (
              <button type="button" className="btn-action-confirm" onClick={onClose}>
                Cerrar
              </button>
            )}
          </div>
        </div>
      ) : (
        /* PASO 1: BÚSQUEDA POR NÚMERO DE RESERVA */
        <form onSubmit={handleSearch} className="cancel-search-form">
          <div className="form-field full">
            <label htmlFor="cancel-reservation-code">Número de Reserva *</label>
            <div className="cancel-code-input-wrap">
              <span className="cancel-hash-prefix" aria-hidden="true">
                #
              </span>
              <input
                id="cancel-reservation-code"
                type="text"
                required
                maxLength={40}
                placeholder="Ej. A1B2C3D4"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value.toUpperCase());
                  setError('');
                }}
                autoFocus
                autoComplete="off"
              />
            </div>
            <small className="cancel-code-hint">
              Encuéntralo en la parte superior de tu ticket digital (ej. <code>CONFIRMACIÓN #A1B2C3D4</code>).
            </small>
          </div>

          {error && <div className="error-alert">{error}</div>}

          <div className="modal-footer-actions full">
            <button type="button" className="btn-action-cancel" onClick={onClose}>
              Cerrar
            </button>
            <button type="submit" className="btn-action-confirm" disabled={searching}>
              {searching ? 'Buscando reserva…' : 'Buscar Reserva →'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}
