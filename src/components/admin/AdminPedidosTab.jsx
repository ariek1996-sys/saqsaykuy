'use client';
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { TABLES } from '../../reservations.mjs';
import { formatSoles } from '../../data/constants.js';
import { IconPlus, IconSearch } from '../../admin_icons.jsx';
import { selectAllProducts } from '../../store/menuSlice.js';
import { selectActiveReservationsByDate } from '../../store/reservationsSlice.js';
import {
  selectOrderStatusFilter,
  selectOrderSearch,
  selectOrderStats,
  selectFilteredOrders,
  setOrderStatusFilter,
  setOrderSearch,
  addOrder,
  updateOrderStatus,
  calcOrderTotal
} from '../../store/operationsSlice.js';
import { useUI } from '../../context/AppContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import ModalShell from '../ui/ModalShell.jsx';

const STATUS_META = {
  pendiente: { label: 'Pendiente', next: 'preparando', nextLabel: '👨‍🍳 Enviar a cocina', cls: 'st-pendiente' },
  preparando: { label: 'En cocina', next: 'listo', nextLabel: '🔔 Marcar listo', cls: 'st-preparando' },
  listo: { label: 'Listo p/ servir', next: 'entregado', nextLabel: '🍽️ Entregar en mesa', cls: 'st-listo' },
  entregado: { label: 'Entregado', next: 'pagado', nextLabel: '💳 Cobrar cuenta', cls: 'st-entregado' },
  pagado: { label: 'Pagado', next: null, nextLabel: null, cls: 'st-pagado' },
  anulado: { label: 'Anulado', next: null, nextLabel: null, cls: 'st-anulado' }
};

export default function AdminPedidosTab() {
  const dispatch = useDispatch();
  const statusFilter = useSelector(selectOrderStatusFilter);
  const savedSearch = useSelector(selectOrderSearch);
  const stats = useSelector(selectOrderStats);
  const orders = useSelector(selectFilteredOrders);
  const products = useSelector(selectAllProducts);
  const activeReservations = useSelector(selectActiveReservationsByDate);
  const { showNotice } = useUI();

  const [localSearch, setLocalSearch] = useState(savedSearch);
  const debouncedSearch = useDebounce(localSearch, 200);

  // Estado del modal Nuevo Pedido
  const [modalOpen, setModalOpen] = useState(false);
  const [tableId, setTableId] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Yape / Plin');
  const [notes, setNotes] = useState('');
  const [cart, setCart] = useState({}); // { [productId]: qty }
  const [formError, setFormError] = useState('');

  useEffect(() => {
    dispatch(setOrderSearch(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  const availableProducts = products.filter((p) => p.status === 'disponible');

  const cartItems = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([pid, qty]) => {
      const prod = products.find((p) => p.id === Number(pid));
      return prod ? { productId: prod.id, name: prod.name, price: prod.price, qty } : null;
    })
    .filter(Boolean);

  const cartTotal = cartItems.reduce((sum, it) => sum + it.price * it.qty, 0);

  function changeQty(productId, delta) {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[productId] || 0) + delta);
      const next = { ...prev, [productId]: nextQty };
      if (nextQty === 0) delete next[productId];
      return next;
    });
    setFormError('');
  }

  function handleOpenNewOrder() {
    setTableId(1);
    setCustomerName('');
    setPaymentMethod('Yape / Plin');
    setNotes('');
    setCart({});
    setFormError('');
    setModalOpen(true);
  }

  function handleCreateOrder(e) {
    e.preventDefault();
    if (!cartItems.length) {
      setFormError('Agrega al menos un plato o bebida de la carta a la comanda.');
      return;
    }
    const tableObj = TABLES.find((t) => t.id === Number(tableId));
    dispatch(
      addOrder({
        table: Number(tableId),
        zone: tableObj?.zone || 'Salón',
        customerName: customerName.trim() || `Mesa ${tableId}`,
        paymentMethod,
        notes: notes.trim(),
        items: cartItems
      })
    );
    setModalOpen(false);
    showNotice(`Comanda creada para Mesa ${tableId} (${formatSoles(cartTotal)}).`);
  }

  function handleAdvance(order) {
    const meta = STATUS_META[order.status];
    if (!meta?.next) return;
    dispatch(updateOrderStatus({ id: order.id, status: meta.next }));
    showNotice(`Pedido ${order.id} actualizado a "${STATUS_META[meta.next].label}".`);
  }

  function handleCancelOrder(order) {
    if (!window.confirm(`¿Deseas anular el pedido ${order.id} de ${order.customerName}?`)) return;
    dispatch(updateOrderStatus({ id: order.id, status: 'anulado' }));
    showNotice(`Pedido ${order.id} anulado.`);
  }

  return (
    <div className="tab-pedidos-content">
      <div className="carta-header-row">
        <div>
          <h2>Gestión de Pedidos y Comandas</h2>
          <p className="greeting-sub">
            Control de comandas de salón y cocina sincronizado con el stock disponible en carta.
          </p>
        </div>
        <div className="carta-header-btns">
          <button type="button" className="btn-primary-wine" onClick={handleOpenNewOrder}>
            <IconPlus size={14} />
            <span>Nueva comanda</span>
          </button>
        </div>
      </div>

      {/* 4 KPI CHIPS SUPERIORES */}
      <div className="carta-stat-chips-grid">
        <div className="stat-chip">
          <strong>{stats.activeCount}</strong> <span>Pedidos activos</span>
        </div>
        <div className="stat-chip">
          <strong className="text-warn">{stats.kitchenCount}</strong> <span>En cola / cocina</span>
        </div>
        <div className="stat-chip">
          <strong style={{ color: '#15803d' }}>{stats.readyCount}</strong> <span>Listos para servir</span>
        </div>
        <div className="stat-chip">
          <strong>{formatSoles(stats.totalRevenue)}</strong> <span>Facturación en comandas</span>
        </div>
      </div>

      {/* BARRA DE FILTROS Y BUSCADOR */}
      <div className="ops-toolbar-card">
        <div className="carta-category-tabs">
          {[
            { key: 'todos', label: `Todos (${stats.total})` },
            { key: 'pendiente', label: 'Pendientes' },
            { key: 'preparando', label: 'En cocina' },
            { key: 'listo', label: 'Listos' },
            { key: 'entregado', label: 'Entregados' },
            { key: 'pagado', label: 'Pagados' }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={statusFilter === tab.key ? 'active' : ''}
              onClick={() => dispatch(setOrderStatusFilter(tab.key))}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="search-input-wrap" style={{ minWidth: 250 }}>
          <IconSearch size={15} className="search-prefix-icon" />
          <input
            type="search"
            placeholder="Buscar pedido, mesa, cliente o plato…"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="input-menu-search"
          />
        </div>
      </div>

      {/* GRILLA DE COMANDAS */}
      {orders.length === 0 ? (
        <div className="ops-empty-box">
          <p>No hay pedidos que coincidan con el filtro seleccionado.</p>
        </div>
      ) : (
        <div className="orders-cards-grid">
          {orders.map((order) => {
            const meta = STATUS_META[order.status] || STATUS_META.pendiente;
            const total = calcOrderTotal(order);
            return (
              <article key={order.id} className={`order-ticket-card ${meta.cls}`}>
                <div className="order-card-head">
                  <div>
                    <span className="order-code-tag">{order.id}</span>
                    <strong className="order-table-title">
                      Mesa {order.table} · {order.zone}
                    </strong>
                  </div>
                  <span className={`order-status-pill ${meta.cls}`}>{meta.label}</span>
                </div>

                <div className="order-meta-sub">
                  <span>👤 {order.customerName}</span>
                  <span>🕒 {order.createdAt} h · {order.paymentMethod}</span>
                </div>

                <ul className="order-items-ul">
                  {order.items.map((item, idx) => (
                    <li key={`${order.id}-${idx}`}>
                      <span>
                        <strong>{item.qty}×</strong> {item.name}
                      </span>
                      <span>{formatSoles(item.price * item.qty)}</span>
                    </li>
                  ))}
                </ul>

                {order.notes && <p className="order-kitchen-note">📝 {order.notes}</p>}

                <div className="order-card-footer">
                  <div className="order-total-col">
                    <small>Total</small>
                    <strong>{formatSoles(total)}</strong>
                  </div>

                  <div className="order-actions-pair">
                    {meta.next && (
                      <button
                        type="button"
                        className="btn-order-advance"
                        onClick={() => handleAdvance(order)}
                      >
                        {meta.nextLabel}
                      </button>
                    )}
                    {!['pagado', 'anulado'].includes(order.status) && (
                      <button
                        type="button"
                        className="btn-t-action-pill release"
                        onClick={() => handleCancelOrder(order)}
                      >
                        Anular
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* MODAL NUEVA COMANDA */}
      {modalOpen && (
        <ModalShell
          onClose={() => setModalOpen(false)}
          cardClassName="order-modal-card"
          eyebrow="❖ COMANDA DE SALÓN · SAQSAYKUY"
          title="Registrar Nuevo Pedido"
          subtitle="Selecciona la mesa, el comensal y los platos disponibles en cocina."
        >
          <form onSubmit={handleCreateOrder} className="order-create-form">
            <div className="two-cols-field">
              <div className="form-field">
                <label>Mesa asignada *</label>
                <select
                  value={tableId}
                  onChange={(e) => setTableId(Number(e.target.value))}
                >
                  {TABLES.map((t) => (
                    <option key={t.id} value={t.id}>
                      Mesa {t.id} · {t.zone} ({t.seats}p)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Método de pago</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="Yape / Plin">Yape / Plin</option>
                  <option value="Tarjeta">Tarjeta Visa / Mastercard</option>
                  <option value="Efectivo">Efectivo</option>
                </select>
              </div>
            </div>

            <div className="form-field full">
              <label>Nombre del comensal *</label>
              <input
                type="text"
                required
                placeholder="Ej. Valeria Mendoza"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              {activeReservations.length > 0 && (
                <div className="quick-guest-chips">
                  <small>Reservas de hoy:</small>
                  {activeReservations.slice(0, 3).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className="reason-chip-btn"
                      onClick={() => {
                        setCustomerName(r.name);
                        setTableId(Number(r.table));
                      }}
                    >
                      {r.name} (M{r.table})
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="form-field full">
              <label>Platos y bebidas disponibles ({availableProducts.length})</label>
              <div className="order-dish-picker">
                {availableProducts.map((p) => {
                  const qty = cart[p.id] || 0;
                  return (
                    <div key={p.id} className={`dish-pick-row ${qty > 0 ? 'selected' : ''}`}>
                      <div>
                        <strong>{p.name}</strong>
                        <small>{p.category} · {formatSoles(p.price)}</small>
                      </div>
                      <div className="qty-stepper">
                        <button type="button" onClick={() => changeQty(p.id, -1)} disabled={qty === 0}>
                          −
                        </button>
                        <span>{qty}</span>
                        <button type="button" onClick={() => changeQty(p.id, 1)}>
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="form-field full">
              <label>Notas para cocina (opcional)</label>
              <input
                type="text"
                maxLength={160}
                placeholder="Ej. Sin cebolla, punto medio, servir bebidas primero…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {formError && <div className="error-alert">{formError}</div>}

            <div className="order-modal-summary">
              <span>Total de comanda ({cartItems.reduce((s, i) => s + i.qty, 0)} ítems):</span>
              <strong>{formatSoles(cartTotal)}</strong>
            </div>

            <div className="modal-footer-actions full">
              <button
                type="button"
                className="btn-action-cancel"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn-action-confirm">
                Enviar Comanda a Cocina
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}
