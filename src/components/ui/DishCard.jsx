'use client';
import React from 'react';
import { useCurrency } from '../../context/AppContext.jsx';

/**
 * Componente Reutilizable Memoizado (React.memo):
 * Tarjeta gastronómica reutilizable tanto en la portada ("showcase") como en La Carta ("menu").
 * Consume CurrencyContext para mostrar el precio actualizado en PEN o USD sin prop drilling.
 */
const DishCard = React.memo(function DishCard({ dish, variant = 'menu', onReserve }) {
  const { formatPrice } = useCurrency();

  if (variant === 'showcase') {
    return (
      <div className="dish-showcase-card">
        <div className="dish-img-box">
          <img src={dish.image} alt={dish.name} loading="lazy" decoding="async" />
        </div>
        <div className="dish-details">
          <div className="dish-header">
            <h3>{dish.name}</h3>
            <span className="dish-price">{formatPrice(dish.price)}</span>
          </div>
          <p>{dish.desc}</p>
          <button
            type="button"
            className="btn-dish-card-action"
            onClick={onReserve}
          >
            Pedir en reserva &nbsp;→
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="carta-dish-card">
      <div className="carta-dish-photo">
        <img src={dish.image} alt={dish.name} loading="lazy" decoding="async" />
        {dish.status === 'agotado' ? (
          <span className="badge-dish-status agot">Agotado hoy</span>
        ) : dish.badge ? (
          <span className="badge-dish-status">{dish.badge}</span>
        ) : null}
      </div>
      <div className="carta-dish-info">
        <div className="dish-topline">
          <h3>{dish.name}</h3>
          <span className="dish-soles">{formatPrice(dish.price)}</span>
        </div>
        <p className="dish-desc-text">{dish.desc}</p>
        <button
          type="button"
          className="btn-card-reserve-item"
          disabled={dish.status === 'agotado'}
          onClick={onReserve}
        >
          {dish.status === 'agotado' ? 'No disponible hoy' : 'Pedir en mi reserva \u00A0→'}
        </button>
      </div>
    </div>
  );
});

export default DishCard;
