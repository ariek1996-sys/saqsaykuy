'use client';
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  IconArrowUpRight,
  IconPlus,
  IconSearch,
  IconEdit,
  IconMoreHorizontal,
  IconX,
  IconCamera
} from '../../admin_icons.jsx';
import {
  selectMenuState,
  selectMenuStats,
  selectFilteredAdminProducts,
  setAdminCategoryFilter,
  setAdminStatusFilter,
  setAdminSearch,
  setEditingProduct,
  saveProduct,
  toggleProductStatus
} from '../../store/menuSlice.js';
import { useUI, useCurrency } from '../../context/AppContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import StatusBadge from '../ui/StatusBadge.jsx';

export default function AdminCartaTab() {
  const dispatch = useDispatch();
  const { adminCategoryFilter, adminStatusFilter, adminSearch, editingProduct } =
    useSelector(selectMenuState);
  const stats = useSelector(selectMenuStats);
  const filteredProducts = useSelector(selectFilteredAdminProducts);
  const { setView, showNotice } = useUI();
  const { formatPrice } = useCurrency();

  // Búsqueda optimizada con debounce para no disparar filtros Redux en cada tecla
  const [localSearch, setLocalSearch] = useState(adminSearch);
  const debouncedSearch = useDebounce(localSearch, 200);

  useEffect(() => {
    dispatch(setAdminSearch(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    dispatch(saveProduct(editingProduct));
    showNotice(`Producto "${editingProduct.name}" actualizado en carta.`);
  };

  return (
    <div className="tab-carta-content">
      <div className="carta-header-row">
        <div>
          <h2>Gestión de carta</h2>
          <p className="greeting-sub">Cuida cada sabor: organiza productos, precios y disponibilidad.</p>
        </div>
        <div className="carta-header-btns">
          <button type="button" className="btn-secondary-pill" onClick={() => setView('web')}>
            Vista previa <IconArrowUpRight size={13} />
          </button>
          <button
            type="button"
            className="btn-primary-wine"
            onClick={() => {
              dispatch(
                setEditingProduct({
                  id: Date.now(),
                  name: '',
                  category: 'Platos criollos',
                  price: 40,
                  status: 'disponible',
                  badge: 'Nuevo en carta',
                  desc: '',
                  image:
                    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
                  orders: 0
                })
              );
            }}
          >
            <IconPlus size={14} />
            <span>Nuevo producto</span>
          </button>
        </div>
      </div>

      {/* 4 CONTADORES SUPERIORES */}
      <div className="carta-stat-chips-grid">
        <div className="stat-chip">
          <strong>{stats.total}</strong> <span>Productos en carta</span>
        </div>
        <div className="stat-chip">
          <strong>3</strong> <span>Categorías</span>
        </div>
        <div className="stat-chip">
          <strong>{stats.availableCount}</strong> <span>Disponibles</span>
        </div>
        <div className="stat-chip">
          <strong className="text-warn">{stats.outOfStockCount}</strong> <span>Agotado</span>
        </div>
      </div>

      <div className="carta-work-split">
        <div className="carta-table-wrapper">
          <div className="carta-toolbar">
            <div className="carta-category-tabs">
              <button
                type="button"
                className={adminCategoryFilter === 'todos' ? 'active' : ''}
                onClick={() => dispatch(setAdminCategoryFilter('todos'))}
              >
                Todos ({stats.total})
              </button>
              <button
                type="button"
                className={adminCategoryFilter === 'criollos' ? 'active' : ''}
                onClick={() => dispatch(setAdminCategoryFilter('criollos'))}
              >
                Criollos ({stats.criollosCount})
              </button>
              <button
                type="button"
                className={adminCategoryFilter === 'bebidas' ? 'active' : ''}
                onClick={() => dispatch(setAdminCategoryFilter('bebidas'))}
              >
                Bebidas ({stats.bebidasCount})
              </button>
              <button
                type="button"
                className={adminCategoryFilter === 'postres' ? 'active' : ''}
                onClick={() => dispatch(setAdminCategoryFilter('postres'))}
              >
                Postres ({stats.postresCount})
              </button>
            </div>

            <div className="carta-search-row">
              <div className="search-input-wrap">
                <IconSearch size={15} className="search-prefix-icon" />
                <input
                  type="search"
                  placeholder="Buscar por nombre de producto…"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="input-menu-search"
                />
              </div>
              <select
                value={adminStatusFilter}
                onChange={(e) => dispatch(setAdminStatusFilter(e.target.value))}
                className="select-menu-status"
              >
                <option value="todos">Todos los estados</option>
                <option value="disponible">Disponibles</option>
                <option value="agotado">Agotados</option>
              </select>
            </div>
          </div>

          <div className="products-table">
            <div className="p-table-head">
              <span>PRODUCTO</span>
              <span>CATEGORÍA</span>
              <span>PRECIO</span>
              <span>ESTADO</span>
              <span>ACCIONES</span>
            </div>

            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className={`p-table-row ${editingProduct?.id === p.id ? 'row-selected' : ''}`}
              >
                <div className="p-cell-product">
                  <img src={p.image} alt={p.name} className="p-table-thumb" loading="lazy" />
                  <div>
                    <strong>{p.name}</strong>
                    <small>{p.badge || p.desc.slice(0, 30) + '…'}</small>
                  </div>
                </div>
                <span className="p-cell-category">{p.category}</span>
                <span className="p-cell-price">{formatPrice(p.price)}</span>
                <span>
                  <StatusBadge
                    variant={p.status === 'disponible' ? 'disp' : 'agot'}
                    label={p.status === 'disponible' ? 'Disponible' : 'Agotado'}
                  />
                </span>
                <div className="p-cell-actions">
                  <button
                    type="button"
                    className="btn-icon-action"
                    title="Editar producto"
                    onClick={() => dispatch(setEditingProduct(p))}
                  >
                    <IconEdit size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon-action"
                    title="Alternar disponibilidad"
                    onClick={() => {
                      dispatch(toggleProductStatus(p.id));
                      showNotice(`Disponibilidad de "${p.name}" actualizada.`);
                    }}
                  >
                    <IconMoreHorizontal size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-table-footer">
            <span>
              Mostrando {filteredProducts.length} de {stats.total} productos
            </span>
            <div className="p-pagination">
              <button type="button" className="page-num active">
                1
              </button>
            </div>
          </div>
        </div>

        {/* PANEL LATERAL DE EDICIÓN */}
        {editingProduct && (
          <div className="edit-product-sidepanel">
            <div className="sidepanel-header">
              <h3>Editar producto</h3>
              <button
                type="button"
                className="btn-close-side"
                onClick={() => dispatch(setEditingProduct(null))}
                aria-label="Cerrar"
              >
                <IconX size={16} />
              </button>
            </div>
            <p className="sidepanel-desc">Actualiza los detalles visibles en la carta.</p>

            <div className="edit-photo-box">
              <img src={editingProduct.image} alt={editingProduct.name} />
              <button
                type="button"
                className="btn-change-photo"
                onClick={() => {
                  const newUrl = prompt('Ingresa la URL de la nueva foto:', editingProduct.image);
                  if (newUrl) dispatch(setEditingProduct({ ...editingProduct, image: newUrl }));
                }}
              >
                <IconCamera size={14} />
                <span>Cambiar foto</span>
              </button>
            </div>

            <form onSubmit={handleSave} className="edit-product-form">
              <div className="field-group">
                <label>Nombre del producto</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) =>
                    dispatch(setEditingProduct({ ...editingProduct, name: e.target.value }))
                  }
                />
              </div>

              <div className="two-cols-field">
                <div className="field-group">
                  <label>Categoría</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      dispatch(setEditingProduct({ ...editingProduct, category: e.target.value }))
                    }
                  >
                    <option value="Platos criollos">Platos criollos</option>
                    <option value="Bebidas">Bebidas</option>
                    <option value="Postres">Postres</option>
                  </select>
                </div>
                <div className="field-group">
                  <label>Precio (S/)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={editingProduct.price}
                    onChange={(e) =>
                      dispatch(
                        setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                      )
                    }
                  />
                </div>
              </div>

              <div className="field-group">
                <label>Descripción</label>
                <textarea
                  rows={3}
                  maxLength={140}
                  value={editingProduct.desc}
                  onChange={(e) =>
                    dispatch(setEditingProduct({ ...editingProduct, desc: e.target.value }))
                  }
                />
                <small className="char-limit">{editingProduct.desc.length}/140 caracteres</small>
              </div>

              <div className="field-group">
                <label>Distintivo</label>
                <input
                  type="text"
                  value={editingProduct.badge || ''}
                  placeholder="Ej. El favorito de la casa"
                  onChange={(e) =>
                    dispatch(setEditingProduct({ ...editingProduct, badge: e.target.value }))
                  }
                />
              </div>

              <div className="toggle-switch-field">
                <div>
                  <strong>Disponible en carta</strong>
                  <small>Los clientes podrán pedirlo en el restaurante</small>
                </div>
                <input
                  type="checkbox"
                  checked={editingProduct.status === 'disponible'}
                  onChange={(e) =>
                    dispatch(
                      setEditingProduct({
                        ...editingProduct,
                        status: e.target.checked ? 'disponible' : 'agotado'
                      })
                    )
                  }
                  className="checkbox-toggle"
                />
              </div>

              <div className="sidepanel-actions">
                <button type="submit" className="btn-save-wine">
                  Guardar cambios
                </button>
                <button
                  type="button"
                  className="btn-cancel-link"
                  onClick={() => dispatch(setEditingProduct(null))}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
