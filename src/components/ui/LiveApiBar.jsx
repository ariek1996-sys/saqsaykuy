'use client';
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectWeather,
  selectExchangeRate,
  selectExternalApiStatus,
  loadExternalServices
} from '../../store/externalApiSlice.js';
import { useCurrency } from '../../context/AppContext.jsx';

/**
 * Componente Reutilizable Memoizado:
 * Integra datos de APIs Externas consumidas con Axios (Open-Meteo + ExchangeRate)
 * almacenados en Redux Toolkit junto al selector global de moneda vía Context API.
 */
const LiveApiBar = React.memo(function LiveApiBar({ compact = false }) {
  const dispatch = useDispatch();
  const weather = useSelector(selectWeather);
  const exchange = useSelector(selectExchangeRate);
  const status = useSelector(selectExternalApiStatus);
  const { currency, toggleCurrency } = useCurrency();

  if (compact) {
    return (
      <div className="live-api-topbar">
        <span className="live-weather-pill" title={`${weather.recommendation} (${weather.source})`}>
          <span>{weather.icon}</span>
          <span>
            Barranco: <strong>{weather.temperature}°C</strong> · {weather.label}
          </span>
        </span>

        <button
          type="button"
          className="currency-toggle-pill"
          onClick={toggleCurrency}
          title={`Tipo de cambio en vivo (${exchange.source}): 1 USD ≈ S/ ${exchange.penPerUsd}`}
        >
          <span>{currency === 'PEN' ? '🇵🇪 S/ PEN' : '🇺🇸 $ USD'}</span>
          <small>1 USD ≈ S/ {exchange.penPerUsd}</small>
        </button>
      </div>
    );
  }

  return (
    <div className="external-api-panel">
      <div className="external-api-card">
        <div className="ext-api-head">
          <span className="ext-api-badge">AXIOS · OPEN-METEO API</span>
          <button
            type="button"
            className="btn-ext-refresh"
            disabled={status === 'loading'}
            onClick={() => dispatch(loadExternalServices())}
            title="Actualizar APIs externas"
          >
            {status === 'loading' ? 'Actualizando…' : '↻ Sincronizar'}
          </button>
        </div>
        <div className="ext-api-body">
          <span className="ext-weather-emoji">{weather.icon}</span>
          <div>
            <strong>
              {weather.location}: {weather.temperature}°C · {weather.label}
            </strong>
            <p>{weather.recommendation}</p>
            <small>
              Humedad {weather.humidity}% · Viento {weather.windSpeed} km/h · Fuente: {weather.source}
            </small>
          </div>
        </div>
      </div>

      <div className="external-api-card">
        <div className="ext-api-head">
          <span className="ext-api-badge">AXIOS · EXCHANGERATE API</span>
          <button type="button" className="btn-ext-currency" onClick={toggleCurrency}>
            Moneda activa: <strong>{currency}</strong> (Cambiar)
          </button>
        </div>
        <div className="ext-api-body">
          <span className="ext-weather-emoji">💱</span>
          <div>
            <strong>1 USD = S/ {exchange.penPerUsd} PEN</strong>
            <p>
              Los precios de la carta y garantía se convierten en tiempo real usando Context API + Redux.
            </p>
            <small>
              Tasa PEN→USD: {exchange.usdRate} · Fuente: {exchange.source}
            </small>
          </div>
        </div>
      </div>
    </div>
  );
});

export default LiveApiBar;
