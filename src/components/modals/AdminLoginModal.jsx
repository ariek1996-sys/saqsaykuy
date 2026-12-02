'use client';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { IconX } from '../../admin_icons.jsx';
import { useUI } from '../../context/AppContext.jsx';
import { selectRestaurantSettings } from '../../store/operationsSlice.js';

export default function AdminLoginModal({ onLogin, onClose }) {
  const settings = useSelector(selectRestaurantSettings);
  const { setPublicPage, showNotice } = useUI();

  const [role, setRole] = useState('admin'); // 'cliente' | 'admin'
  const [user, setUser] = useState('admin');
  const [pass, setPass] = useState('admin123');
  const [error, setError] = useState('');

  function switchRole(nextRole) {
    setRole(nextRole);
    setError('');
    if (nextRole === 'admin') {
      setUser('admin');
      setPass('admin123');
    } else {
      setUser('cliente@saqsaykuy.pe');
      setPass('saqsaykuy2026');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanedUser = user.trim();

    if (role === 'cliente') {
      if (!cleanedUser || !pass.trim()) {
        setError('Ingresa tu correo electrónico y contraseña de demostración.');
        return;
      }
      const displayName = cleanedUser.includes('@')
        ? cleanedUser.split('@')[0]
        : cleanedUser;
      setPublicPage('carta');
      showNotice(`Bienvenido a casa, ${displayName}. Descubre nuestra carta o reserva tu mesa.`);
      onClose();
      return;
    }

    // Acceso de administración (acepta 'admin' o 'admin@saqsaykuy.pe' con 'admin123')
    const normalizedAdmin =
      cleanedUser.toLowerCase() === 'admin@saqsaykuy.pe' ? 'admin' : cleanedUser;
    const ok = onLogin(normalizedAdmin, pass);
    if (!ok) {
      setError('Credenciales incorrectas. Usa admin / admin123 para ingresar al panel.');
    }
  }

  const brandName = settings.name || 'Saqsaykuy';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Acceso a Saqsaykuy"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="figma-login-card">
        <button
          type="button"
          className="figma-login-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          <IconX size={18} />
        </button>

        {/* CABECERA BURDEOS EDITORIAL (FIGMA 00 · ACCESO) */}
        <div className="figma-login-hero">
          <span className="figma-demo-eyebrow">MODO DE DEMOSTRACIÓN</span>
          <h2 className="figma-brand-wordmark">{brandName}</h2>
          <span className="figma-brand-subline">— COCINA PERUANA —</span>
          <p className="figma-brand-tagline">
            Una mesa para
            <br />
            nuestras tradiciones.
          </p>
        </div>

        {/* CUERPO CREMA CON SELECTOR CLIENTE / ADMINISTRACIÓN */}
        <div className="figma-login-body">
          <div className="figma-login-heading">
            <h3>{role === 'admin' ? 'Acceso del equipo' : 'Bienvenido a casa'}</h3>
            <p>
              {role === 'admin'
                ? 'Gestiona los pedidos y reservas de nuestra cocina.'
                : 'La sazón de siempre, a un paso de ti.'}
            </p>
          </div>

          <div className="figma-role-switcher" role="tablist" aria-label="Tipo de acceso">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'cliente'}
              className={`figma-role-tab ${role === 'cliente' ? 'active' : ''}`}
              onClick={() => switchRole('cliente')}
            >
              Cliente
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'admin'}
              className={`figma-role-tab ${role === 'admin' ? 'active' : ''}`}
              onClick={() => switchRole('admin')}
            >
              Administración
            </button>
          </div>

          <form onSubmit={handleSubmit} className="figma-login-form">
            <div className="figma-field">
              <label htmlFor="figma-login-user">
                {role === 'admin' ? 'Usuario o correo electrónico' : 'Correo electrónico'}
              </label>
              <input
                id="figma-login-user"
                type="text"
                required
                placeholder={role === 'admin' ? 'admin' : 'cliente@saqsaykuy.pe'}
                value={user}
                onChange={(e) => {
                  setUser(e.target.value);
                  setError('');
                }}
                autoFocus
              />
            </div>

            <div className="figma-field">
              <label htmlFor="figma-login-pass">Contraseña</label>
              <input
                id="figma-login-pass"
                type="password"
                required
                placeholder="••••••••"
                value={pass}
                onChange={(e) => {
                  setPass(e.target.value);
                  setError('');
                }}
              />
            </div>

            {error && <div className="error-alert">{error}</div>}

            <button type="submit" className="figma-login-submit">
              {role === 'admin' ? 'Entrar al panel' : `Entrar a ${brandName}`}
            </button>
          </form>

          <div className="figma-login-footnote">
            <p>
              {role === 'admin'
                ? 'Credenciales demo precargadas: admin / admin123.'
                : 'Entra con datos precargados. No introduzcas credenciales reales.'}
            </p>
            <span>SABOR QUE NOS ENCUENTRA</span>
          </div>
        </div>
      </div>
    </div>
  );
}
