'use client';
import React from 'react';
import { useAuth, useUI } from '../../context/AppContext.jsx';

export default function PublicFooter() {
  const { isAdmin, setLoginModalOpen } = useAuth();
  const { setView, setAdminTab } = useUI();

  return (
    <footer id="visitanos" className="saqsaykuy-footer">
      <div className="container footer-grid">
        <div className="footer-col brand-col">
          <div className="footer-logo">
            <span className="brand-symbol">❖</span>
            <span>Saqsaykuy</span>
          </div>
          <p>
            Restaurante peruano contemporáneo. Celebrando los sabores de la tierra y el calor de la buena mesa.
          </p>
        </div>

        <div className="footer-col">
          <h4>Horarios de Atención</h4>
          <p>Lunes a Domingo</p>
          <p>Almuerzo: 12:00 a 16:30 hs</p>
          <p>Cena: 19:00 a 23:00 hs</p>
        </div>

        <div className="footer-col">
          <h4>Ubicación &amp; Contacto</h4>
          <p>Av. El Polo 405, Santiago de Surco</p>
          <p>Lima, Perú · +51 (01) 437-8890</p>
        </div>

        <div className="footer-col admin-col">
          <h4>Gestión Interna</h4>
          {isAdmin ? (
            <button
              type="button"
              className="btn-footer-mode"
              onClick={() => {
                setView('admin');
                setAdminTab('resumen');
              }}
            >
              Panel de Administración
            </button>
          ) : (
            <button
              type="button"
              className="btn-footer-mode"
              onClick={() => setLoginModalOpen(true)}
            >
              Acceso Personal (Admin)
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
