'use client';
import React from 'react';
import { dateKey } from '../../reservations.mjs';

/**
 * Componente Reutilizable Memoizado (React.memo): Calendario Interactivo
 * Permite seleccionar fechas, alternar días rápidos y ver aforo confirmado.
 */
const InteractiveCalendar = React.memo(function InteractiveCalendar({
  date,
  onDateChange,
  activeCount,
  formattedDate
}) {
  return (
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
      </div>
      <span className="reservations-count-meta">
        {activeCount} reservas confirmadas para el {formattedDate}
      </span>
    </div>
  );
});

export default InteractiveCalendar;
