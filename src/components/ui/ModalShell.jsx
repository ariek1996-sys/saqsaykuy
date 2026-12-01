'use client';
import React from 'react';
import { IconX } from '../../admin_icons.jsx';

/**
 * Componente Reutilizable con Composición Avanzada de Props (Slots + Children):
 * Envuelve cualquier diálogo modal con backdrop interactivo, cierre accesible,
 * encabezado parametrizable y pie opcional.
 */
export default function ModalShell({
  onClose,
  cardClassName = 'booking-modal-card',
  eyebrow,
  title,
  subtitle,
  children,
  footer
}) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className={cardClassName}>
        <button
          type="button"
          className="btn-close-corner"
          onClick={onClose}
          aria-label="Cerrar"
        >
          <IconX size={18} />
        </button>

        {(eyebrow || title || subtitle) && (
          <div className="modal-header-block">
            {eyebrow && <span className="symbol-small">{eyebrow}</span>}
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
        )}

        {children}

        {footer}
      </div>
    </div>
  );
}
