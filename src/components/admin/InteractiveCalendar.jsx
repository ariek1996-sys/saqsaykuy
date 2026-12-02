'use client';
import React from 'react';
import { dateKey } from '../../reservations.mjs';

/**
 * Componente Reutilizable Memoizado (React.memo): Calendario Interactivo
 * Permite seleccionar fechas, alternar días rápidos (incluyendo el próximo feriado peruano)
 * y alertar automáticamente cuando la fecha seleccionada es un feriado nacional (Axios + Nager.Date).
 */
const InteractiveCalendar = React.memo(function InteractiveCalendar({
  date,
  onDateChange,
  activeCount,
  formattedDate,
  selectedHoliday = null,
  nextHoliday = null
}) {
  return (
    <div className="admin-date-bar-wrap">
      <div className="admin-date-bar">
        <label>
          Fecha a inspeccionar:
          <input
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </label>
        <div className="date-quick-chips">
          <button
            type="button"
            className={date === dateKey() ? 'active' : ''}
            onClick={() => onDateChange(dateKey())}
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() + 1);
              onDateChange(dateKey(d));
            }}
          >
            Mañana
          </button>
          {nextHoliday && (
            <button
              type="button"
              className={`holiday-quick-chip ${date === nextHoliday.date ? 'active' : ''}`}
              onClick={() => onDateChange(nextHoliday.date)}
              title={`Ir al próximo feriado nacional: ${nextHoliday.localName} (${nextHoliday.date})`}
            >
              🇵🇪 {nextHoliday.localName}
            </button>
          )}
        </div>
        <span className="reservations-count-meta">
          {activeCount} reservas confirmadas para el {formattedDate}
        </span>
      </div>

      {selectedHoliday && (
        <div className="holiday-alert-banner" role="status">
          <span className="holiday-alert-flag">🇵🇪</span>
          <div>
            <strong>Día Feriado Nacional · Alta Demanda:</strong> {selectedHoliday.localName}
          </div>
          <span className="holiday-api-source-tag">Nager.Date · Axios</span>
        </div>
      )}
    </div>
  );
});

export default InteractiveCalendar;
