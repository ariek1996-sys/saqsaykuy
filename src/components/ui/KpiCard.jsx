'use client';
import React from 'react';

/**
 * Componente Reutilizable Memoizado (React.memo):
 * Tarjeta de indicador clave (KPI) para el tablero administrativo.
 */
const KpiCard = React.memo(function KpiCard({ title, icon, value, note, noteClassName = 'kpi-growth green' }) {
  return (
    <div className="kpi-card">
      <div className="kpi-card-head">
        <span>{title}</span>
        <span className="kpi-icon">{icon}</span>
      </div>
      <strong className="kpi-main-val">{value}</strong>
      <span className={noteClassName}>{note}</span>
    </div>
  );
});

export default KpiCard;
