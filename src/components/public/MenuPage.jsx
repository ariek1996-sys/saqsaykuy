'use client';
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectAllProducts, setCartaActiveFilter } from '../../store/menuSlice.js';
import { useUI, useCurrency } from '../../context/AppContext.jsx';
import DishCard from '../ui/DishCard.jsx';

const MENU_SECTIONS = [
  { num: '01', key: 'criollos', title: 'Platos criollos' },
  { num: '02', key: 'bebidas', title: 'Bebidas' },
  { num: '03', key: 'postres', title: 'Postres' }
];

export default function MenuPage() {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const cartaActiveFilter = useSelector((state) => state.menu.cartaActiveFilter);
  const { openNewBooking } = useUI();
  const { currency, toggleCurrency, penPerUsd } = useCurrency();

  return (
    <div className="figma-screen-carta">
      <section className="portada-carta-section">
        <div className="container">
          <div className="portada-carta-wine-banner">
            <span className="portada-eyebrow-tag">DE NUESTRA COCINA A TU MESA</span>
            <h1 className="portada-carta-title">Nuestra carta</h1>
            <p className="portada-carta-subtitle">
              Los sabores que nos definen, preparados con ingredientes peruanos y recetas de antes.
            </p>
          </div>
        </div>
      </section>

      <section className="filtros-carta-section">
        <div className="container">
          <div className="filtros-pills-bar">
            {[
              { key: 'todos', label: 'Toda la carta' },
              { key: 'criollos', label: 'Platos criollos' },
              { key: 'bebidas', label: 'Bebidas' },
              { key: 'postres', label: 'Postres' }
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`filtro-pill ${cartaActiveFilter === tab.key ? 'active' : ''}`}
                onClick={() => dispatch(setCartaActiveFilter(tab.key))}
              >
                {tab.label}
              </button>
            ))}

            <button
              type="button"
              className="filtro-pill currency-pill-menu"
              onClick={toggleCurrency}
              title={`Convertir precios en vivo (1 USD = S/ ${penPerUsd})`}
            >
              💱 Ver en {currency === 'PEN' ? 'USD ($)' : 'Soles (S/)'}
            </button>
          </div>
        </div>
      </section>

      <section className="seleccion-gastronomica-section">
        <div className="container">
          {MENU_SECTIONS.filter(
            (sec) => cartaActiveFilter === 'todos' || cartaActiveFilter === sec.key
          ).map((sec) => (
            <div key={sec.key} className="carta-numbered-category">
              <div className="cat-num-heading">
                <span className="cat-num">{sec.num}</span>
                <h2>{sec.title}</h2>
              </div>

              <div className="carta-dishes-grid">
                {products
                  .filter((p) => p.category === sec.title)
                  .map((dish) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      variant="menu"
                      onReserve={openNewBooking}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="carta-cta-banner-section">
        <div className="container">
          <div className="carta-cta-wine-card">
            <span className="section-pill-gold">VIVE LA EXPERIENCIA</span>
            <h2>¿Listo para disfrutar nuestra propuesta?</h2>
            <p>
              Reserva tu mesa en línea para garantizar disponibilidad y saborear cada plato recién elaborado por nuestro equipo.
            </p>
            <button
              type="button"
              className="btn-hero-solid-white"
              onClick={openNewBooking}
            >
              Reservar una mesa ahora &nbsp;→
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
