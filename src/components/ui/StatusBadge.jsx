'use client';
import React from 'react';

/**
 * Componente Reutilizable Memoizado (React.memo):
 * Insignia de estado reutilizada en tablas de carta, reservas y panel de resumen.
 */
const StatusBadge = React.memo(function StatusBadge({
  variant = 'disp',
  label,
  className = ''
}) {
  return (
    <span className={`status-badge-chip ${variant} ${className}`.trim()}>
      {label}
    </span>
  );
});

export default StatusBadge;
