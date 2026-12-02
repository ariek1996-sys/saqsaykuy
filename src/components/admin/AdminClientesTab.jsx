'use client';
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { formatSoles } from '../../data/constants.js';
import { IconPlus, IconSearch, IconX } from '../../admin_icons.jsx';
import {
  selectCustomerFilter,
  selectCustomerSearch,
  selectSelectedCustomerId,
  selectCustomerStats,
  selectFilteredCustomers,
  setCustomerFilter,
  setCustomerSearch,
  setSelectedCustomerId,
  saveCustomer,
  toggleCustomerVip
} from '../../store/operationsSlice.js';
import { useUI, useModals } from '../../context/AppContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import ModalShell from '../ui/ModalShell.jsx';

function getInitials(name) {
  return String(name || 'CL')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function AdminClientesTab() {
  const dispatch = useDispatch();
  const filter = useSelector(selectCustomerFilter);
  const savedSearch = useSelector(selectCustomerSearch);
  const selectedId = useSelector(selectSelectedCustomerId);
  const stats = useSelector(selectCustomerStats);
  const customers = useSelector(selectFilteredCustomers);
  const { showNotice } = useUI();
  const { openEditBooking } = useModals();

  const [localSearch, setLocalSearch] = useState(savedSearch);
  const debouncedSearch = useDebounce(localSearch, 200);

  // Panel de edición rápida del cliente seleccionado
  const selectedCustomer = customers.find((c) => c.id === selectedId) || null;
  const [editDraft, setEditDraft] = useState(null);

  // Modal de nuevo cliente
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newDraft, setNewDraft] = useState({
    name: '',
    phone: '',
    email: '',
    preferredZone: 'Salón',
    allergies: 'Ninguna',
    notes: '',
    vip: false
  });

  useEffect(() => {
    dispatch(setCustomerSearch(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  function openCustomerDetail(c) {
    dispatch(setSelectedCustomerId(c.id));
    setEditDraft({
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email || '',
      preferredZone: c.preferredZone || 'Salón',
      allergies: c.allergies || 'Ninguna',
      notes: c.notes || '',
      vip: Boolean(c.vip)
    });
  }

  function handleSaveDetail(e) {
    e.preventDefault();
    if (!editDraft) return;
    dispatch(saveCustomer(editDraft));
    showNotice(`Ficha de cliente "${editDraft.name}" actualizada.`);
  }

  function handleCreateCustomer(e) {
    e.preventDefault();
    if (!newDraft.name.trim() || !newDraft.phone.trim()) return;
    dispatch(saveCustomer(newDraft));
    setNewModalOpen(false);
    setNewDraft({
      name: '',
      phone: '',
      email: '',
      preferredZone: 'Salón',
      allergies: 'Ninguna',
      notes: '',
      vip: false
    });
    showNotice(`Cliente "${newDraft.name}" registrado en el directorio.`);
  }

  function handleBookForCustomer(c) {
    openEditBooking({
      name: c.name,
      phone: c.phone,
      notes: c.allergies && c.allergies !== 'Ninguna' ? `Alergia: ${c.allergies}` : ''
    });
  }

  return (
    <div className="tab-clientes-content">
      <div className="carta-header-row">
        <div>
          <h2>Directorio de Clientes y Fidelización</h2>
          <p className="greeting-sub">
            Base de comensales sincronizada automáticamente con las reservas en línea del restaurante.
          </p>
        </div>
        <div className="carta-header-btns">
          <button
            type="button"
            className="btn-primary-wine"
            onClick={() => setNewModalOpen(true)}
          >
            <IconPlus size={14} />
            <span>Nuevo cliente</span>
          </button>
        </div>
      </div>

      {/* 4 KPI CHIPS */}
      <div className="carta-stat-chips-grid">
        <div className="stat-chip">
          <strong>{stats.total}</strong> <span>Clientes registrados</span>
        </div>
        <div className="stat-chip">
          <strong className="text-warn">{stats.vipCount}</strong> <span>Clientes VIP ★</span>
        </div>
        <div className="stat-chip">
          <strong style={{ color: '#15803d' }}>{stats.withActiveRes}</strong> <span>Con reservas activas</span>
        </div>
        <div className="stat-chip">
          <strong>{stats.retentionPct}%</strong> <span>Comensales recurrentes</span>
        </div>
      </div>

      <div className="carta-work-split">
        <div className="carta-table-wrapper">
          <div className="carta-toolbar">
            <div className="carta-category-tabs">
              {[
                { key: 'todos', label: `Todos (${stats.total})` },
                { key: 'vip', label: `VIP ★ (${stats.vipCount})` },
                { key: 'frecuentes', label: `Frecuentes (${stats.frequentCount})` },
                { key: 'activos', label: `Con reserva activa (${stats.withActiveRes})` }
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={filter === tab.key ? 'active' : ''}
                  onClick={() => dispatch(setCustomerFilter(tab.key))}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="carta-search-row">
              <div className="search-input-wrap">
                <IconSearch size={15} className="search-prefix-icon" />
                <input
                  type="search"
                  placeholder="Buscar por nombre, teléfono, correo o zona…"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="input-menu-search"
                />
              </div>
            </div>
          </div>

          <div className="products-table">
            <div className="c-table-head">
              <span>CLIENTE</span>
              <span>CONTACTO</span>
              <span>VISITAS</span>
              <span>CONSUMO EST.</span>
              <span>ACCIONES</span>
            </div>

            {customers.map((c) => (
              <div
                key={c.id}
                className={`c-table-row ${selectedId === c.id ? 'row-selected' : ''}`}
                onClick={() => openCustomerDetail(c)}
              >
                <div className="p-cell-product">
                  <span className={`client-avatar-circle ${c.vip ? 'is-vip' : ''}`}>
                    {getInitials(c.name)}
                  </span>
                  <div>
                    <strong>
                      {c.name}{' '}
                      {c.vip && <span className="vip-star-pill">★ VIP</span>}
                    </strong>
                    <small>
                      Zona: {c.preferredZone}
                      {c.allergies && c.allergies !== 'Ninguna' && c.allergies !== 'Sin registrar'
                        ? ` · ⚠ ${c.allergies}`
                        : ''}
                    </small>
                  </div>
                </div>

                <div className="c-contact-cell">
                  <strong>{c.phone}</strong>
                  <small>{c.email || 'Sin correo'}</small>
                </div>

                <div className="c-visits-cell">
                  <strong>{c.visits} {c.visits === 1 ? 'visita' : 'visitas'}</strong>
                  <small>
                    {c.activeReservations > 0
                      ? `${c.activeReservations} activa${c.activeReservations > 1 ? 's' : ''}`
                      : `Últ.: ${c.lastVisit || '—'}`}
                  </small>
                </div>

                <span className="p-cell-price">{formatSoles(c.totalSpent)}</span>

                <div className="p-cell-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={`btn-t-action-pill ${c.vip ? 'vip-active' : ''}`}
                    title={c.vip ? 'Quitar VIP' : 'Marcar como VIP'}
                    onClick={() => {
                      dispatch(toggleCustomerVip({ id: c.id, fallbackCustomer: c }));
                      showNotice(
                        c.vip ? `${c.name} ya no figura como VIP.` : `${c.name} marcado como Cliente VIP ★.`
                      );
                    }}
                  >
                    ★
                  </button>
                  <button
                    type="button"
                    className="btn-t-action-pill edit"
                    onClick={() => handleBookForCustomer(c)}
                  >
                    + Reservar
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-table-footer">
            <span>Mostrando {customers.length} de {stats.total} clientes</span>
            <span>Sincronizado en vivo con Agenda de Reservas</span>
          </div>
        </div>

        {/* PANEL LATERAL DE FICHA DE CLIENTE */}
        {selectedCustomer && editDraft && (
          <div className="edit-product-sidepanel">
            <div className="sidepanel-header">
              <h3>Ficha del Comensal</h3>
              <button
                type="button"
                className="btn-close-side"
                onClick={() => {
                  dispatch(setSelectedCustomerId(null));
                  setEditDraft(null);
                }}
                aria-label="Cerrar"
              >
                <IconX size={16} />
              </button>
            </div>
            <p className="sidepanel-desc">
              Preferencias culinarias, alergias e historial de visitas en Saqsaykuy.
            </p>

            <form onSubmit={handleSaveDetail} className="edit-product-form">
              <div className="field-group">
                <label>Nombre completo</label>
                <input
                  type="text"
                  required
                  value={editDraft.name}
                  onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                />
              </div>

              <div className="two-cols-field">
                <div className="field-group">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    required
                    value={editDraft.phone}
                    onChange={(e) => setEditDraft({ ...editDraft, phone: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Zona preferida</label>
                  <select
                    value={editDraft.preferredZone}
                    onChange={(e) => setEditDraft({ ...editDraft, preferredZone: e.target.value })}
                  >
                    <option value="Salón">Salón</option>
                    <option value="Terraza">Terraza</option>
                    <option value="Privado">Privado</option>
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label>Correo electrónico</label>
                <input
                  type="text"
                  placeholder="cliente@ejemplo.com"
                  value={editDraft.email}
                  onChange={(e) => setEditDraft({ ...editDraft, email: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label>Alergias o restricciones alimentarias</label>
                <input
                  type="text"
                  value={editDraft.allergies}
                  onChange={(e) => setEditDraft({ ...editDraft, allergies: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label>Notas de hospitalidad</label>
                <textarea
                  rows={3}
                  value={editDraft.notes}
                  onChange={(e) => setEditDraft({ ...editDraft, notes: e.target.value })}
                />
              </div>

              <div className="toggle-switch-field">
                <div>
                  <strong>Cliente VIP ★</strong>
                  <small>Prioridad en asignación de mesas y celebraciones</small>
                </div>
                <input
                  type="checkbox"
                  className="checkbox-toggle"
                  checked={editDraft.vip}
                  onChange={(e) => setEditDraft({ ...editDraft, vip: e.target.checked })}
                />
              </div>

              {selectedCustomer.reservationHistory.length > 0 && (
                <div className="client-history-mini">
                  <strong>Historial en agenda ({selectedCustomer.reservationHistory.length}):</strong>
                  <ul>
                    {selectedCustomer.reservationHistory.slice(0, 4).map((r) => (
                      <li key={r.id}>
                        <span>{r.date} · {r.time} (M{r.table})</span>
                        <span className={r.status === 'confirmed' ? 'h-ok' : 'h-cancel'}>
                          {r.status === 'confirmed' ? 'Confirmada' : 'Cancelada'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="sidepanel-actions">
                <button type="submit" className="btn-save-wine">
                  Guardar ficha
                </button>
                <button
                  type="button"
                  className="btn-secondary-pill"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => handleBookForCustomer(selectedCustomer)}
                >
                  + Crear reserva para este cliente
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* MODAL NUEVO CLIENTE */}
      {newModalOpen && (
        <ModalShell
          onClose={() => setNewModalOpen(false)}
          cardClassName="block-modal-card"
          eyebrow="❖ CRM COMENSALES · SAQSAYKUY"
          title="Registrar Nuevo Cliente"
          subtitle="Agrega un comensal frecuente o corporativo al directorio."
        >
          <form onSubmit={handleCreateCustomer} className="block-table-form">
            <div className="form-field full">
              <label>Nombre y Apellido *</label>
              <input
                type="text"
                required
                placeholder="Ej. Mariana Torres"
                value={newDraft.name}
                onChange={(e) => setNewDraft({ ...newDraft, name: e.target.value })}
                autoFocus
              />
            </div>

            <div className="two-cols-field">
              <div className="form-field">
                <label>Teléfono *</label>
                <input
                  type="tel"
                  required
                  placeholder="987 654 321"
                  value={newDraft.phone}
                  onChange={(e) => setNewDraft({ ...newDraft, phone: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Zona preferida</label>
                <select
                  value={newDraft.preferredZone}
                  onChange={(e) => setNewDraft({ ...newDraft, preferredZone: e.target.value })}
                >
                  <option value="Salón">Salón</option>
                  <option value="Terraza">Terraza</option>
                  <option value="Privado">Privado</option>
                </select>
              </div>
            </div>

            <div className="form-field full">
              <label>Correo electrónico</label>
              <input
                type="email"
                placeholder="mariana@correo.com"
                value={newDraft.email}
                onChange={(e) => setNewDraft({ ...newDraft, email: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <label>Alergias o notas especiales</label>
              <input
                type="text"
                placeholder="Ej. Sin gluten, prefiere terraza"
                value={newDraft.allergies}
                onChange={(e) => setNewDraft({ ...newDraft, allergies: e.target.value })}
              />
            </div>

            <div className="toggle-switch-field" style={{ margin: '4px 0' }}>
              <div>
                <strong>Marcar como Cliente VIP ★</strong>
                <small>Destacar en el directorio y recepción</small>
              </div>
              <input
                type="checkbox"
                className="checkbox-toggle"
                checked={newDraft.vip}
                onChange={(e) => setNewDraft({ ...newDraft, vip: e.target.checked })}
              />
            </div>

            <div className="modal-footer-actions full">
              <button
                type="button"
                className="btn-action-cancel"
                onClick={() => setNewModalOpen(false)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn-action-confirm">
                Registrar Cliente
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}
