'use client';
import React, { useState } from 'react';
import { IconX } from '../../admin_icons.jsx';

export default function AdminLoginModal({ onLogin, onClose }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const ok = onLogin(user.trim(), pass);
    if (!ok) {
      setError('Credenciales incorrectas. Verifica usuario y contraseña.');
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="login-split-card">
        <button type="button" className="btn-close-corner" onClick={onClose} aria-label="Cerrar">
          <IconX size={18} />
        </button>

        <div className="login-cover-side">
          <div className="cover-quote">
            <span className="quote-mark">“</span>
            <p>Detrás de cada gran experiencia, un gran equipo.</p>
            <cite>— Saqsaykuy Restaurant</cite>
          </div>
        </div>

        <div className="login-form-side">
          <div className="login-title-block">
            <span className="symbol-small">❖ Saqsaykuy</span>
            <h2>Bienvenido de nuevo.</h2>
            <p>Acceso al sistema administrativo del restaurante.</p>
          </div>

          <div className="credentials-helper">
            <strong>Credenciales Demo:</strong> Usuario: <code>admin</code> | Clave:{' '}
            <code>admin123</code>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label>Usuario o Correo Institucional</label>
              <input
                type="text"
                required
                placeholder="admin"
                value={user}
                onChange={(e) => {
                  setUser(e.target.value);
                  setError('');
                }}
                autoFocus
              />
            </div>

            <div className="input-group">
              <label>Contraseña</label>
              <input
                type="password"
                required
                placeholder="admin123"
                value={pass}
                onChange={(e) => {
                  setPass(e.target.value);
                  setError('');
                }}
              />
            </div>

            {error && <div className="error-alert">{error}</div>}

            <div className="form-submit-row">
              <button type="submit" className="btn-login-wine">
                Iniciar sesión
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
