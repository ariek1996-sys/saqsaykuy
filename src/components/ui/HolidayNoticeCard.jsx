'use client';
import React, { useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectUpcomingPeruHolidays,
  selectHolidaysSource,
  selectHolidaysStatus,
  selectActiveHolidayYear,
  loadPeruHolidays
} from '../../store/externalApiSlice.js';
import { setSelectedDate } from '../../store/reservationsSlice.js';
import { useUI } from '../../context/AppContext.jsx';
import { prettyDate } from '../../data/constants.js';

/**
 * Componente Reutilizable Memoizado: Próximos Feriados del Perú (Nager.Date API vía Axios)
 * Incluye sincronización manual con cancelación automática de solicitudes previas (AbortController).
 */
const HolidayNoticeCard = React.memo(function HolidayNoticeCard() {
  const dispatch = useDispatch();
  const upcoming = useSelector(selectUpcomingPeruHolidays);
  const source = useSelector(selectHolidaysSource);
  const status = useSelector(selectHolidaysStatus);
  const year = useSelector(selectActiveHolidayYear);
  const { setAdminTab } = useUI();
  const activeRequestRef = useRef(null);

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort();
    };
  }, []);

  const handleRefresh = () => {
    // Cancela la solicitud Axios anterior en curso antes de iniciar una nueva
    activeRequestRef.current?.abort();
    activeRequestRef.current = dispatch(loadPeruHolidays({ year }));
  };

  const inspectHoliday = (dateStr) => {
    dispatch(setSelectedDate(dateStr));
    setAdminTab('reservas');
  };

  return (
    <div className="holidays-api-strip">
      <div className="holidays-strip-head">
        <div>
          <span className="ext-api-badge">AXIOS · FERIADOS DEL PERÚ ({year})</span>
          <h4>Próximos días feriados de alta demanda</h4>
        </div>
        <button
          type="button"
          className="btn-ext-refresh"
          onClick={handleRefresh}
          title="Sincronizar feriados desde Nager.Date API (Axios con retry y AbortController)"
        >
          {status === 'loading' ? 'Sincronizando…' : '↻ Sincronizar'}
        </button>
      </div>

      <div className="holidays-pills-grid">
        {upcoming.map((h) => (
          <button
            key={h.date}
            type="button"
            className="holiday-chip-card"
            onClick={() => inspectHoliday(h.date)}
            title="Ver agenda y mesas para este feriado"
          >
            <span className="holiday-flag">🇵🇪</span>
            <div className="holiday-chip-text">
              <strong>{h.localName}</strong>
              <small>{prettyDate(h.date)}</small>
            </div>
            <span className="holiday-demand-tag">Alta demanda →</span>
          </button>
        ))}
      </div>

      <small className="holidays-source-meta">
        Fuente: {source} · Prevención de congestión con reintentos automáticos y cancelación de solicitudes.
      </small>
    </div>
  );
});

export default HolidayNoticeCard;
