'use client';
import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { formatSoles } from '../../data/constants.js';
import {
  DEFAULT_RESTAURANT_SETTINGS,
  selectRestaurantSettings,
  updateRestaurantSettings,
  resetRestaurantSettings
} from '../../store/operationsSlice.js';
import { useAuth, useUI } from '../../context/AppContext.jsx';

export default function AdminConfigTab() {
  const dispatch = useDispatch();
  const settings = useSelector(selectRestaurantSettings);
  const { changePassword } = useAuth();
  const { showNotice } = useUI();

  const [form, setForm] = useState(settings);
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passFeedback, setPassFeedback] = useState({ type: '', text: '' });

  function handlePasswordChange(e) {
    e.preventDefault();
    const res = changePassword(passForm);
    if (!res.ok) {
      setPassFeedback({ type: 'error', text: res.error });
      return;
    }
    setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setPassFeedback({
      type: 'success',
      text: 'Contraseña actualizada. Úsala en tu próximo inicio de sesión.'
    });
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSave(e) {
    e.preventDefault();
    if (!form.acceptYape && !form.acceptCard && !form.acceptCash) {
      alert('Debes mantener habilitado al menos un método de garantía en la pasarela.');
      return;
    }
    dispatch(updateRestaurantSettings(form));
    showNotice('Configuración del restaurante guardada y aplicada en tiempo real.');
  }

  function handleReset() {
    if (!window.confirm('¿Restaurar todos los parámetros del restaurante a los valores predeterminados?')) {
      return;
    }
    dispatch(resetRestaurantSettings());
    setForm(DEFAULT_RESTAURANT_SETTINGS);
    showNotice('Configuración restaurada a los valores predeterminados.');
  }

  return (
    <div className="tab-config-content">
      <div className="carta-header-row">
        <div>
          <h2>Configuración del Restaurante</h2>
          <p className="greeting-sub">
            Los cambios se reflejan en vivo en la pasarela de pago, el ticket digital, el pie de página y el estado del local.
          </p>
        </div>
        <div className="carta-header-btns">
          <button type="button" className="btn-secondary-pill" onClick={handleReset}>
            Restaurar valores
          </button>
          <button type="submit" form="restaurant-settings-form" className="btn-primary-wine">
            Guardar configuración
          </button>
        </div>
      </div>

      <form id="restaurant-settings-form" onSubmit={handleSave} className="config-cards-grid">
        {/* TARJETA 1: IDENTIDAD Y CONTACTO */}
        <section className="dashboard-card config-card">
          <h3>1. Identidad y Datos de Contacto</h3>
          <p className="config-sub">Visible en la web pública, pie de página y comprobantes digitales.</p>

          <div className="edit-product-form">
            <div className="two-cols-field">
              <div className="field-group">
                <label>Nombre comercial</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label>Teléfono principal</label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </div>
            </div>

            <div className="field-group">
              <label>Eslogan</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label>Dirección del local</label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label>Número Yape / Plin oficial (Pasarela)</label>
              <input
                type="text"
                required
                value={form.yapeNumber}
                onChange={(e) => updateField('yapeNumber', e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* TARJETA 2: ESTADO OPERATIVO Y HORARIOS */}
        <section className="dashboard-card config-card">
          <h3>2. Estado del Local y Horarios</h3>
          <p className="config-sub">Controla el indicador en vivo de la barra superior y turnos de atención.</p>

          <div className="toggle-switch-field" style={{ marginTop: 4 }}>
            <div>
              <strong>{form.isOpen ? '🟢 Restaurante abierto' : '🔴 Restaurante cerrado temporalmente'}</strong>
              <small>Actualiza inmediatamente el estado en el encabezado administrativo</small>
            </div>
            <input
              type="checkbox"
              className="checkbox-toggle"
              checked={form.isOpen}
              onChange={(e) => updateField('isOpen', e.target.checked)}
            />
          </div>

          <div className="edit-product-form">
            <div className="two-cols-field">
              <div className="field-group">
                <label>Turno Almuerzo</label>
                <input
                  type="text"
                  value={form.lunchHours}
                  onChange={(e) => updateField('lunchHours', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label>Turno Cena</label>
                <input
                  type="text"
                  value={form.dinnerHours}
                  onChange={(e) => updateField('dinnerHours', e.target.value)}
                />
              </div>
            </div>

            <div className="config-info-pill">
              🌎 Zona horaria fijada en <strong>America/Lima (UTC-5)</strong> · 6 mesas operativas (26 asientos máx.)
            </div>
          </div>
        </section>

        {/* TARJETA 3: POLÍTICAS DE RESERVA Y GARANTÍA */}
        <section className="dashboard-card config-card">
          <h3>3. Políticas de Reserva y Garantía</h3>
          <p className="config-sub">
            Monto actual de garantía: <strong>{formatSoles(form.depositAmount)}</strong> · Tolerancia: <strong>{form.toleranceMinutes} min</strong>.
          </p>

          <div className="edit-product-form">
            <div className="two-cols-field">
              <div className="field-group">
                <label>Depósito de garantía (S/)</label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  step={5}
                  value={form.depositAmount}
                  onChange={(e) => updateField('depositAmount', Number(e.target.value))}
                />
              </div>
              <div className="field-group">
                <label>Tolerancia de llegada (min)</label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  step={5}
                  value={form.toleranceMinutes}
                  onChange={(e) => updateField('toleranceMinutes', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="field-group">
              <label>Duración estándar de visita</label>
              <select
                value={form.defaultDuration}
                onChange={(e) => updateField('defaultDuration', Number(e.target.value))}
              >
                <option value={60}>60 minutos (1 hora)</option>
                <option value={90}>90 minutos (1 hora y media)</option>
                <option value={120}>120 minutos (2 horas)</option>
              </select>
            </div>

            <div className="toggle-switch-field">
              <div>
                <strong>Permitir cancelación de cliente con N° de reserva</strong>
                <small>Habilita el autoservicio con código de ticket (#XXXXXXXX)</small>
              </div>
              <input
                type="checkbox"
                className="checkbox-toggle"
                checked={form.allowClientCancel}
                onChange={(e) => updateField('allowClientCancel', e.target.checked)}
              />
            </div>
          </div>
        </section>

        {/* TARJETA 4: MÉTODOS DE PAGO Y ALERTAS */}
        <section className="dashboard-card config-card">
          <h3>4. Pasarela de Pago y Alertas Inteligentes</h3>
          <p className="config-sub">Activa o desactiva canales de garantía y alertas automáticas del calendario.</p>

          <div className="toggle-switch-field" style={{ marginTop: 4 }}>
            <div>
              <strong>Yape / Plin (Código QR)</strong>
              <small>Canal preferido por el 75% de comensales</small>
            </div>
            <input
              type="checkbox"
              className="checkbox-toggle"
              checked={form.acceptYape}
              onChange={(e) => updateField('acceptYape', e.target.checked)}
            />
          </div>

          <div className="toggle-switch-field">
            <div>
              <strong>Tarjeta Visa / Mastercard</strong>
              <small>Pago de garantía en línea con tarjeta</small>
            </div>
            <input
              type="checkbox"
              className="checkbox-toggle"
              checked={form.acceptCard}
              onChange={(e) => updateField('acceptCard', e.target.checked)}
            />
          </div>

          <div className="toggle-switch-field">
            <div>
              <strong>Pago en Local (Compromiso de asistencia)</strong>
              <small>Bloquea la mesa sin pago adelantado</small>
            </div>
            <input
              type="checkbox"
              className="checkbox-toggle"
              checked={form.acceptCash}
              onChange={(e) => updateField('acceptCash', e.target.checked)}
            />
          </div>

          <div className="toggle-switch-field">
            <div>
              <strong>Alertas de Feriados del Perú (Axios · Nager.Date)</strong>
              <small>Avisa automáticamente días festivos de alta demanda</small>
            </div>
            <input
              type="checkbox"
              className="checkbox-toggle"
              checked={form.holidayAlertsEnabled}
              onChange={(e) => updateField('holidayAlertsEnabled', e.target.checked)}
            />
          </div>
        </section>
      </form>

      {/* TARJETA 5: SEGURIDAD Y CAMBIO DE CONTRASEÑA ADMINISTRATIVA */}
      <section className="dashboard-card config-card" style={{ marginTop: 18 }}>
        <h3>5. Seguridad y Contraseña de Administración</h3>
        <p className="config-sub">
          Cambia la contraseña de acceso del equipo administrativo. Se almacena únicamente como hash seguro y nunca se muestra en el inicio de sesión.
        </p>

        <form onSubmit={handlePasswordChange} className="edit-product-form" autoComplete="off">
          <div className="two-cols-field">
            <div className="field-group">
              <label htmlFor="cfg-cur-pass">Contraseña actual</label>
              <input
                id="cfg-cur-pass"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={passForm.currentPassword}
                onChange={(e) => {
                  setPassForm((p) => ({ ...p, currentPassword: e.target.value }));
                  setPassFeedback({ type: '', text: '' });
                }}
              />
            </div>

            <div className="field-group">
              <label htmlFor="cfg-new-pass">Nueva contraseña (mín. 8 caracteres)</label>
              <input
                id="cfg-new-pass"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="••••••••"
                value={passForm.newPassword}
                onChange={(e) => {
                  setPassForm((p) => ({ ...p, newPassword: e.target.value }));
                  setPassFeedback({ type: '', text: '' });
                }}
              />
            </div>
          </div>

          <div className="two-cols-field" style={{ alignItems: 'end' }}>
            <div className="field-group">
              <label htmlFor="cfg-confirm-pass">Confirmar nueva contraseña</label>
              <input
                id="cfg-confirm-pass"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="••••••••"
                value={passForm.confirmPassword}
                onChange={(e) => {
                  setPassForm((p) => ({ ...p, confirmPassword: e.target.value }));
                  setPassFeedback({ type: '', text: '' });
                }}
              />
            </div>

            <div className="field-group">
              <button type="submit" className="btn-primary-wine" style={{ width: '100%' }}>
                Actualizar contraseña
              </button>
            </div>
          </div>

          {passFeedback.text && (
            <div
              className={passFeedback.type === 'error' ? 'error-alert' : 'config-info-pill'}
              role="status"
            >
              {passFeedback.type === 'success' ? '✓ ' : ''}
              {passFeedback.text}
            </div>
          )}
        </form>
      </section>

      <footer className="admin-canvas-footer" style={{ marginTop: 14 }}>
        <span>
          {settings.updatedAt
            ? `Último cambio guardado: ${new Date(settings.updatedAt).toLocaleString('es-PE')}`
            : 'Configuración sincronizada con valores oficiales de Saqsaykuy'}
        </span>
        <span>Persistencia local activa (localStorage · SSR-safe)</span>
      </footer>
    </div>
  );
}
