'use client';
import React from 'react';
import { useSelector } from 'react-redux';
import { useAuth, useUI, useModals } from '../../context/AppContext.jsx';
import { selectRestaurantSettings } from '../../store/operationsSlice.js';

export default function PublicFooter() {
  const { isAdmin, setLoginModalOpen } = useAuth();
  const { setView, setAdminTab } = useUI();
  const { openCancelModal } = useModals();
  const settings = useSelector(selectRestaurantSettings);

  return (
    <footer id="visitanos" className="saqsaykuy-footer">
      <div className="container footer-grid">
        <div className="footer-col brand-col">
          <div className="footer-logo">
            <span className="brand-symbol">❖</span>
            <span>{settings.name}</span>
          </div>
          <p>
            Restaurante peruano contemporáneo. Celebrando los sabores de la tierra y el calor de la buena mesa.
          </p>
        </div>

        <div className="footer-col">
          <h4>Horarios de Atención</h4>
          <p>Lunes a Domingo</p>
          <p>Almuerzo: {settings.lunchHours}</p>
          <p>Cena: {settings.dinnerHours}</p>
        </div>

        <div className="footer-col">
          <h4>Ubicación &amp; Contacto</h4>
          <p>{settings.address}</p>
          <p>Tel: {settings.phone}</p>
        </div>

        <div className="footer-col admin-col">
          <h4>Gestión de Reservas</h4>
          {settings.allowClientCancel && (
            <button
              type="button"
              className="btn-footer-mode btn-footer-cancel-res"
              onClick={openCancelModal}
            >
              Cancelar con N° de Reserva
            </button>
          )}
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
