'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { TABLES } from '../../reservations.mjs';
import { formatSoles } from '../../data/constants.js';
import { IconPlus, IconSearch } from '../../admin_icons.jsx';
import {
  selectAllProducts,
  selectMenuStats,
  toggleProductStatus
} from '../../store/menuSlice.js';
import { selectActiveReservationsByDate } from '../../store/reservationsSlice.js';
import {
  selectAllOrders,
  selectOrderStatusFilter,
  selectOrderSearch,
  selectFilteredOrders,
  selectRestaurantSettings,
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
  pendiente: {
    badge: 'Nuevo',
    detailBadge: 'Pendiente de aceptar',
    next: 'preparando',
    nextLabel: 'Aceptar pedido',
    cls: 'st-nuevo'
  },
  preparando: {
    badge: 'En preparación',
    detailBadge: 'En preparación',
    next: 'listo',
    nextLabel: 'Marcar como listo',
    cls: 'st-preparando'
  },
  listo: {
    badge: 'Listo',
    detailBadge: 'Listo para entregar',
    next: 'entregado',
    nextLabel: 'Entregar pedido',
    cls: 'st-listo'
  },
  entregado: {
    badge: 'Entregado',
    detailBadge: 'Entregado en mesa',
    next: 'pagado',
    nextLabel: 'Confirmar cobro',
    cls: 'st-entregado'
  },
  pagado: {
    badge: 'Pagado',
    detailBadge: 'Pagado y cerrado',
    next: null,
    nextLabel: null,
    cls: 'st-pagado'
  },
  anulado: {
    badge: 'Anulado',
    detailBadge: 'Pedido anulado',
    next: null,
    nextLabel: null,
    cls: 'st-anulado'
  }
};

export default function AdminPedidosTab() {
  const dispatch = useDispatch();
  const allOrders = useSelector(selectAllOrders);
  const statusFilter = useSelector(selectOrderStatusFilter);
  const savedSearch = useSelector(selectOrderSearch);
  const orders = useSelector(selectFilteredOrders);
  const products = useSelector(selectAllProducts);
  const menuStats = useSelector(selectMenuStats);
  const activeReservations = useSelector(selectActiveReservationsByDate);
  const settings = useSelector(selectRestaurantSettings);
  const { showNotice } = useUI();

  const [localSearch, setLocalSearch] = useState(savedSearch);
  const debouncedSearch = useDebounce(localSearch, 200);
  const [showAllMenu, setShowAllMenu] = useState(false);

  // Pedido seleccionado en el panel Master-Detail (prioriza el primer pedido "Nuevo")
  const [selectedOrderId, setSelectedOrderId] = useState(() => {
    const firstNew = allOrders.find((o) => o.status === 'pendiente');
    return firstNew?.id || allOrders[0]?.id || null;
  });

  // Estado del modal Nueva Comanda
  const [modalOpen, setModalOpen] = useState(false);
  const [tableId, setTableId] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pago en el local');
  const [spiceLevel, setSpiceLevel] = useState('Suave');
  const [notes, setNotes] = useState('');
  const [cart, setCart] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    dispatch(setOrderSearch(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  const selectedOrder = useMemo(() => {
    return (
      orders.find((o) => o.id === selectedOrderId) ||
      allOrders.find((o) => o.id === selectedOrderId) ||
      orders[0] ||
      null
    );
  }, [orders, allOrders, selectedOrderId]);

  const kpiCounts = useMemo(() => {
    const valid = allOrders.filter((o) => o.status !== 'anulado');
    const nuevos = valid.filter((o) => o.status === 'pendiente').length;
    const enCocina = valid.filter((o) =>
      ['preparando', 'listo'].includes(o.status)
    ).length;
    return {
      delDia: valid.length,
      nuevos,
      enCocina
    };
  }, [allOrders]);

  const availableProducts = products.filter((p) => p.status === 'disponible');
  const visibleTodayMenu = showAllMenu ? products : products.slice(0, 6);

  const productPhotoLookup = useMemo(() => {
    const byId = new Map();
    const byName = new Map();
    for (const p of products) {
      byId.set(p.id, p.image);
      byName.set(String(p.name || '').toLowerCase(), p.image);
    }
    return { byId, byName };
  }, [products]);

  const getDishPhoto = (item) =>
    productPhotoLookup.byId.get(item.productId) ||
    productPhotoLookup.byName.get(String(item.name || '').toLowerCase()) ||
    './images/platos/lomo-saltado.jpg';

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
    setPaymentMethod('Pago en el local');
    setSpiceLevel('Suave');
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
    const combinedNotes = [
      `Nivel: ${spiceLevel}`,
      notes.trim()
    ]
      .filter(Boolean)
      .join(' · ');

    dispatch(
      addOrder({
        table: Number(tableId),
        zone: tableObj?.zone || 'Salón',
        customerName: customerName.trim() || `Mesa ${tableId}`,
        paymentMethod,
        notes: combinedNotes,
        items: cartItems
      })
    );
    setModalOpen(false);
    setSelectedOrderId(null);
    showNotice(`Nuevo pedido registrado para Mesa ${tableId} (${formatSoles(cartTotal)}).`);
  }

  function handleAdvance(order) {
    const meta = STATUS_META[order.status];
    if (!meta?.next) return;
    dispatch(updateOrderStatus({ id: order.id, status: meta.next }));
    showNotice(`Pedido #${order.id} actualizado a "${STATUS_META[meta.next].detailBadge}".`);
  }

  function handleCancelOrder(order) {
    if (!window.confirm(`¿Deseas anular el pedido #${order.id} de ${order.customerName}?`)) return;
    dispatch(updateOrderStatus({ id: order.id, status: 'anulado' }));
    showNotice(`Pedido #${order.id} anulado.`);
  }

  const selectedMeta = selectedOrder
    ? STATUS_META[selectedOrder.status] || STATUS_META.pendiente
    : null;

  return (
    <div className="figma-pedidos-shell">
      {/* CABECERA EDITORIAL (FIGMA ADMIN · PEDIDOS DE HOY) */}
      <div className="fp-header-row">
        <div>
          <span className="fp-eyebrow">
            {(settings.name || 'SAQSAYKUY').toUpperCase()} · GESTIÓN DEL RESTAURANTE
          </span>
          <h2 className="fp-page-title">Pedidos de hoy</h2>
        </div>

        <div className="fp-header-right">
          <button type="button" className="btn-primary-wine" onClick={handleOpenNewOrder}>
            <IconPlus size={14} />
            <span>Nueva comanda</span>
          </button>
          <div className="fp-status-stack">
            <span className={`fp-local-pill ${settings.isOpen ? 'open' : 'closed'}`}>
              {settings.isOpen ? 'Local abierto' : 'Local cerrado'}
            </span>
            <small>Sincronizado en vivo</small>
          </div>
        </div>
      </div>

      {/* 3 TARJETAS KPI SUPERIORES (EXACTO AL DISEÑO FIGMA) */}
      <div className="fp-kpi-grid-3">
        <div className="fp-kpi-card">
          <div className="fp-kpi-top">
            <span>Pedidos del día</span>
            <span className="fp-kpi-dot neutral" />
          </div>
          <strong>{kpiCounts.delDia}</strong>
          <small>Recibidos en el restaurante</small>
        </div>

        <div className="fp-kpi-card">
          <div className="fp-kpi-top">
            <span>Nuevos</span>
            <span className="fp-kpi-dot amber" />
          </div>
          <strong>{kpiCounts.nuevos}</strong>
          <small>Pendientes de confirmar</small>
        </div>

        <div className="fp-kpi-card">
          <div className="fp-kpi-top">
            <span>En cocina</span>
            <span className="fp-kpi-dot green" />
          </div>
          <strong>{kpiCounts.enCocina}</strong>
          <small>En preparación</small>
        </div>
      </div>

      {/* ZONA PRINCIPAL MASTER-DETAIL (ÚLTIMOS PEDIDOS + PEDIDO SELECCIONADO) */}
      <div className="fp-master-detail-grid">
        {/* COLUMNA IZQUIERDA: ÚLTIMOS PEDIDOS */}
        <section className="fp-panel-card fp-orders-list-card">
          <div className="fp-panel-head">
            <div>
              <h3>Últimos pedidos</h3>
            </div>
            <span className="fp-panel-meta">{orders.length} pedidos</span>
          </div>

          <div className="fp-filter-bar">
            <div className="fp-filter-pills">
              {[
                { key: 'todos', label: 'Todos' },
                { key: 'pendiente', label: `Nuevos (${kpiCounts.nuevos})` },
                { key: 'preparando', label: 'En preparación' },
                { key: 'listo', label: 'Listos' },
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

            <div className="fp-search-box">
              <IconSearch size={14} className="search-prefix-icon" />
              <input
                type="search"
                placeholder="Buscar #pedido, cliente o plato…"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="fp-table">
            <div className="fp-table-head">
              <span>PEDIDO Y CLIENTE</span>
              <span>ESTADO</span>
              <span style={{ textAlign: 'right' }}>TOTAL</span>
            </div>

            {orders.length === 0 ? (
              <div className="fp-table-empty">
                No hay pedidos con el filtro seleccionado.
              </div>
            ) : (
              orders.map((order) => {
                const meta = STATUS_META[order.status] || STATUS_META.pendiente;
                const total = calcOrderTotal(order);
                const isSelected = selectedOrder?.id === order.id;
                return (
                  <button
                    key={order.id}
                    type="button"
                    className={`fp-table-row ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setSelectedOrderId(order.id)}
                  >
                    <div className="fp-row-client">
                      <strong>#{order.id}</strong>
                      <small>
                        {order.customerName} · {order.createdAt} · Mesa {order.table}
                      </small>
                    </div>
                    <div>
                      <span className={`fp-status-badge ${meta.cls}`}>{meta.badge}</span>
                    </div>
                    <strong className="fp-row-total">{formatSoles(total)}</strong>
                  </button>
                );
              })
            )}
          </div>

          <p className="fp-panel-footnote">
            Los importes se cobran al recoger o al cerrar la cuenta en el local.
          </p>
        </section>

        {/* COLUMNA DERECHA: DETALLE DEL PEDIDO SELECCIONADO */}
        <aside className="fp-panel-card fp-order-detail-card">
          {selectedOrder && selectedMeta ? (
            <>
              <div className="fp-detail-top">
                <h3>Pedido #{selectedOrder.id}</h3>
                <p className="fp-detail-sub">
                  {selectedOrder.customerName} · {selectedOrder.createdAt} · Mesa {selectedOrder.table} ({selectedOrder.zone})
                </p>
                <span className={`fp-status-badge large ${selectedMeta.cls}`}>
                  {selectedMeta.detailBadge}
                </span>
              </div>

              <div className="fp-detail-divider" />

              <ul className="fp-detail-items">
                {selectedOrder.items.map((item, idx) => (
                  <li key={`${selectedOrder.id}-${idx}`}>
                    <div className="fp-detail-item-left">
                      <img
                        src={getDishPhoto(item)}
                        alt={item.name}
                        className="fp-detail-item-thumb"
                        loading="lazy"
                      />
                      <div>
                        <strong>
                          {item.qty} × {item.name}
                        </strong>
                        <small>{item.qty === 1 ? '1 porción' : `${item.qty} porciones`}</small>
                      </div>
                    </div>
                    <span>{formatSoles(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="fp-detail-meta-box">
                <div>
                  <small>Modalidad y pago</small>
                  <strong>
                    Mesa {selectedOrder.table} ({selectedOrder.zone}) · {selectedOrder.paymentMethod}
                  </strong>
                </div>
                {selectedOrder.notes && (
                  <p className="fp-detail-note">📝 {selectedOrder.notes}</p>
                )}
              </div>

              <div className="fp-detail-total-row">
                <span>Importe total</span>
                <strong>{formatSoles(calcOrderTotal(selectedOrder))}</strong>
              </div>

              {selectedMeta.next ? (
                <button
                  type="button"
                  className="fp-btn-accept-full"
                  onClick={() => handleAdvance(selectedOrder)}
                >
                  {selectedMeta.nextLabel}
                </button>
              ) : (
                <div className="fp-detail-closed-banner">
                  {selectedOrder.status === 'pagado'
                    ? '✓ Pedido completado y cobrado'
                    : 'Pedido anulado'}
                </div>
              )}

              {!['pagado', 'anulado'].includes(selectedOrder.status) && (
                <button
                  type="button"
                  className="fp-btn-cancel-link"
                  onClick={() => handleCancelOrder(selectedOrder)}
                >
                  Anular pedido
                </button>
              )}

              <small className="fp-detail-hint">
                Estado sincronizado en vivo con cocina y recepción.
              </small>
            </>
          ) : (
            <div className="fp-table-empty">
              Selecciona un pedido de la lista para ver sus detalles y gestionarlo.
            </div>
          )}
        </aside>
      </div>

      {/* SECCIÓN INFERIOR: LA CARTA DE HOY (EXACTO AL DISEÑO FIGMA) */}
      <section className="fp-today-menu-section">
        <div className="fp-today-menu-head">
          <h3>La carta de hoy</h3>
          <div className="fp-today-menu-right">
            <span>
              {menuStats.availableCount} disponibles · {menuStats.outOfStockCount} agotado
            </span>
            <button
              type="button"
              className="fp-toggle-menu-btn"
              onClick={() => setShowAllMenu((prev) => !prev)}
            >
              {showAllMenu ? 'Ver destacados (6)' : `Ver toda la carta (${products.length})`}
            </button>
          </div>
        </div>

        <div className="fp-today-menu-grid">
          {visibleTodayMenu.map((dish) => (
            <div key={dish.id} className="fp-dish-mini-card">
              <div className="fp-dish-mini-photo">
                <img src={dish.image} alt={dish.name} loading="lazy" decoding="async" />
                <span className="fp-dish-mini-cat">{dish.category}</span>
                {dish.status === 'agotado' && (
                  <span className="fp-dish-mini-out">Agotado</span>
                )}
              </div>
              <div className="fp-dish-mini-body">
                <div className="fp-dish-mini-top">
                  <strong>{dish.name}</strong>
                  <span>{formatSoles(dish.price)}</span>
                </div>
                <p>{dish.desc}</p>
                <button
                  type="button"
                  className={`fp-dish-stock-link ${dish.status === 'disponible' ? 'is-ok' : 'is-out'}`}
                  onClick={() => {
                    dispatch(toggleProductStatus(dish.id));
                    showNotice(`Disponibilidad de "${dish.name}" actualizada.`);
                  }}
                  title="Clic para alternar disponibilidad en cocina"
                >
                  {dish.status === 'disponible' ? '● Disponible' : '○ Agotado'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MODAL NUEVA COMANDA (CON SELECTOR SUAVE / PICANTE INSPIRADO EN FIGMA) */}
      {modalOpen && (
        <ModalShell
          onClose={() => setModalOpen(false)}
          cardClassName="order-modal-card"
          eyebrow="❖ COMANDA DE SALÓN · SAQSAYKUY"
          title="Registrar Nuevo Pedido"
          subtitle="Selecciona mesa, nivel de picante y platos disponibles en cocina."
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
                  <option value="Pago en el local">Pago en el local</option>
                  <option value="Yape / Plin">Yape / Plin</option>
                  <option value="Tarjeta">Tarjeta Visa / Mastercard</option>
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
              <label>¿Qué tan picante? (incluido en el precio)</label>
              <div className="fp-spice-grid">
                {[
                  { key: 'Suave', desc: 'Todo el sabor, sin picante' },
                  { key: 'Picante', desc: 'Un toque intenso de ají' }
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    className={`fp-spice-option ${spiceLevel === opt.key ? 'active' : ''}`}
                    onClick={() => setSpiceLevel(opt.key)}
                  >
                    <span className="fp-spice-radio" />
                    <div>
                      <strong>{opt.key}</strong>
                      <small>{opt.desc}</small>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field full">
              <label>Platos y bebidas disponibles ({availableProducts.length})</label>
              <div className="order-dish-picker">
                {availableProducts.map((p) => {
                  const qty = cart[p.id] || 0;
                  return (
                    <div key={p.id} className={`dish-pick-row ${qty > 0 ? 'selected' : ''}`}>
                      <div className="dish-pick-info">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="dish-pick-thumb"
                          loading="lazy"
                        />
                        <div>
                          <strong>{p.name}</strong>
                          <small>{p.category} · {formatSoles(p.price)}</small>
                        </div>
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
                Confirmar pedido · {formatSoles(cartTotal)}
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}
