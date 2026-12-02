'use client';
import React from 'react';
import { useAuth, useUI, useModals } from '../../context/AppContext.jsx';

export default function PublicNavbar() {
  const { isAdmin, setLoginModalOpen, logout } = useAuth();
  const { setView, publicPage, setPublicPage, setAdminTab } = useUI();
  const { openNewBooking, openCancelModal } = useModals();

  return (
    <>
      <div className="top-announcement-bar">
        DE NUESTRA TIERRA A TU MESA · BARRANCO, LIMA
      </div>

      <header className="saqsaykuy-nav">
        <div className="nav-container">
          <div
            className="nav-brand-wrap"
            role="button"
            tabIndex={0}
            onClick={() => {
              setView('web');
              setPublicPage('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="brand-symbol">❖</span>
            <div className="brand-titles-group">
              <span className="brand-name">Saqsaykuy</span>
              <span className="brand-logo-sub">COCINA PERUANA CON ALMA</span>
            </div>
          </div>

          <nav className="nav-menu">
            <button
              type="button"
              className={`nav-link-btn ${publicPage === 'inicio' ? 'active' : ''}`}
              onClick={() => {
                setPublicPage('inicio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Inicio
            </button>
            <button
              type="button"
              className={`nav-link-btn ${publicPage === 'carta' ? 'active' : ''}`}
              onClick={() => {
                setPublicPage('carta');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              La carta
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => {
                if (publicPage !== 'inicio') setPublicPage('inicio');
                setTimeout(() => {
                  document.getElementById('historia')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
            >
              Nuestra historia
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => {
                document.getElementById('visitanos')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Visítanos
            </button>
            <button
              type="button"
              className="nav-link-btn nav-link-cancel"
              onClick={openCancelModal}
            >
              Cancelar reserva
            </button>
          </nav>

          <div className="nav-actions" suppressHydrationWarning>
            {isAdmin ? (
              <div className="admin-nav-box">
                <button
                  type="button"
                  className="btn-nav-mode"
                  onClick={() => {
                    setView('admin');
                    setAdminTab('resumen');
                  }}
                >
                  Admin
                </button>
                <button type="button" className="btn-nav-logout" onClick={logout}>
                  Salir
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-nav-login-link"
                onClick={() => setLoginModalOpen(true)}
              >
                Iniciar sesión
              </button>
            )}

            <button
              type="button"
              className="btn-reserve-header"
              onClick={openNewBooking}
            >
              Reservar mesa
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
