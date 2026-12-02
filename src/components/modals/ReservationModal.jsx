'use client';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { dateKey, endTime, available, isPeakHour } from '../../reservations.mjs';
import { INITIAL_RESERVATION, formatSoles } from '../../data/constants.js';
import { findHolidayByDate } from '../../services/externalApi.js';
import {
  selectAllLoadedHolidays,
  selectHolidaysByYear,
  loadPeruHolidays
} from '../../store/externalApiSlice.js';
import { selectBlockedTables } from '../../store/reservationsSlice.js';
import { selectRestaurantSettings } from '../../store/operationsSlice.js';
import ModalShell from '../ui/ModalShell.jsx';

export default function ReservationModal({
  date,
  rows,
  initial,
  isAdmin,
  onProceedToPayment,
  onDirectAdminSave,
  onClose
}) {
  const dispatch = useDispatch();
  const allHolidays = useSelector(selectAllLoadedHolidays);
  const holidaysByYear = useSelector(selectHolidaysByYear);
  const blockedTables = useSelector(selectBlockedTables);
  const settings = useSelector(selectRestaurantSettings);

  const [draft, setDraft] = useState({
    ...INITIAL_RESERVATION,
    duration: settings.defaultDuration || 90,
    date,
    ...(initial || {})
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const draftYear = Number((draft.date || '').slice(0, 4));

  // Si el usuario elige una fecha de otro año, carga sus feriados vía Axios con cancelación
  useEffect(() => {
    if (!draftYear || holidaysByYear[draftYear]) return;
    const req = dispatch(loadPeruHolidays({ year: draftYear }));
    return () => req.abort();
  }, [draftYear, holidaysByYear, dispatch]);

  const availableTables = useMemo(
    () => available(rows, draft, blockedTables),
    [rows, draft, blockedTables]
  );
  const isPeak = isPeakHour(draft.time);
  const holidayMatch = useMemo(
    () => findHolidayByDate(allHolidays, draft.date),
    [allHolidays, draft.date]
  );

  const update = useCallback((field, value) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
      ...(['guests', 'date', 'time', 'duration'].includes(field) ? { table: '' } : {})
    }));
    setError('');
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!draft.table) {
      setError('Por favor selecciona una mesa disponible.');
      return;
    }

    if (isAdmin || draft.id) {
      setBusy(true);
      try {
        await onDirectAdminSave(draft);
      } catch (err) {
        setError(err.message || 'Error al guardar.');
      } finally {
        setBusy(false);
      }
    } else {
      onProceedToPayment(draft);
    }
  }

  return (
    <ModalShell
      onClose={onClose}
      cardClassName="booking-modal-card"
      eyebrow="❖ SAQSAYKUY · RESERVAS"
      title={draft.id ? 'Modificar Reserva' : 'Reserva tu Mesa'}
      subtitle={
        isAdmin
          ? 'Asignación directa desde el panel de administración.'
          : 'Selecciona fecha y mesa. En el siguiente paso abonarás el depósito de garantía.'
      }
    >
      {holidayMatch && (
        <div className="holiday-modal-alert" role="status">
          🇵🇪 <strong>Día Feriado · Alta Demanda ({holidayMatch.localName}):</strong> Te recomendamos confirmar tu reserva con anticipación.
        </div>
      )}

      {isPeak && (
        <div className="peak-alert-badge">
          ★ <strong>Turno de Alta Demanda:</strong> Te sugerimos puntualidad en tu llegada.
        </div>
      )}

      <form onSubmit={handleSubmit} className="modal-form-grid">
        <div className="form-field full">
          <label>Nombre y Apellido *</label>
          <input
            type="text"
            required
            maxLength={80}
            placeholder="Ej. Carmen Velásquez"
            value={draft.name}
            onChange={(e) => update('name', e.target.value)}
            autoFocus
          />
        </div>

        <div className="form-field full">
          <label>Teléfono de Contacto (WhatsApp) *</label>
          <input
            type="tel"
            required
            placeholder="Ej. 987 654 321"
            value={draft.phone}
            onChange={(e) => update('phone', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Fecha de Visita *</label>
          <input
            type="date"
            required
            min={dateKey()}
            value={draft.date}
            onChange={(e) => update('date', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Comensales *</label>
          <select
            value={draft.guests}
            onChange={(e) => update('guests', Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6, 8].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'persona' : 'personas'}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Hora de Llegada (12:00 a 22:00) *</label>
          <input
            type="time"
            required
            min="12:00"
            max="22:00"
            step="900"
            value={draft.time}
            onChange={(e) => update('time', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Duración Estimada *</label>
          <select
            value={draft.duration}
            onChange={(e) => update('duration', Number(e.target.value))}
          >
            <option value="60">1 hora (salida: {endTime(draft.time, 60)})</option>
            <option value="90">1 hora y media (salida: {endTime(draft.time, 90)})</option>
            <option value="120">2 horas (salida: {endTime(draft.time, 120)})</option>
          </select>
        </div>

        <div className="form-field full">
          <label>Mesa Asignada *</label>
          <select
            required
            value={draft.table}
            onChange={(e) => update('table', Number(e.target.value))}
          >
            <option value="">-- Elige una mesa libre --</option>
            {availableTables.map((t) => (
              <option key={t.id} value={t.id}>
                Mesa {t.id} · {t.zone} · Capacidad {t.seats} personas
              </option>
            ))}
          </select>
          {!availableTables.length && (
            <p className="no-availability-text">
              ⚠ No hay mesas disponibles a las {draft.time}. Por favor selecciona otro horario o fecha.
            </p>
          )}
        </div>

        <div className="form-field full">
          <label>Notas especiales o preferencias (opcional)</label>
          <input
            type="text"
            maxLength={250}
            placeholder="Alergias, cumpleaños, mesa junto a la ventana…"
            value={draft.notes}
            onChange={(e) => update('notes', e.target.value)}
          />
        </div>

        {error && <div className="error-alert full">{error}</div>}

        <div className="modal-footer-actions full">
          <button type="button" className="btn-action-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="submit"
            className="btn-action-confirm"
            disabled={busy || !availableTables.length}
          >
            {busy
              ? 'Guardando…'
              : isAdmin || draft.id
              ? 'Guardar Cambios'
              : `Continuar al Pago (${formatSoles(settings.depositAmount)}) →`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
