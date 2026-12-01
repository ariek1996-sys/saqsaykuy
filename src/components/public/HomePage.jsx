'use client';
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { HERO_FOOD_IMAGE } from '../../hero_image.js';
import { STORY_IMAGE } from '../../story_image.js';
import { AMBIENTES_DATA } from '../../data/constants.js';
import { selectAllProducts, setCartaActiveFilter } from '../../store/menuSlice.js';
import { selectWeather, selectChefInspiration } from '../../store/externalApiSlice.js';
import { useUI } from '../../context/AppContext.jsx';
import DishCard from '../ui/DishCard.jsx';

export default function HomePage() {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const weather = useSelector(selectWeather);
  const chefInspiration = useSelector(selectChefInspiration);
  const { setPublicPage, openNewBooking } = useUI();

  const goToMenu = (filter = 'todos') => {
    dispatch(setCartaActiveFilter(filter));
    setPublicPage('carta');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="figma-screen-inicio">
      {/* HERO PRINCIPAL SPLIT */}
      <section className="figma-hero-section">
        <div className="hero-split-grid">
          <div className="hero-wine-card">
            <span className="hero-tag-tradicion">TRADICIÓN QUE SE SIENTE</span>
            <h1 className="hero-main-title">
              El Perú se vive.<br />
              El sabor se<br />
              comparte.
            </h1>
            <p className="hero-description">
              Recetas de siempre, ingredientes de nuestra tierra y el cariño de una mesa que te espera.
            </p>
            <div className="hero-cta-wrap">
              <button
                type="button"
                className="btn-hero-solid-white"
                onClick={() => goToMenu('todos')}
              >
                Descubrir la carta &nbsp;↗
              </button>
              <button
                type="button"
                className="btn-hero-underline"
                onClick={openNewBooking}
              >
                Reservar una mesa
              </button>
            </div>
            <div className="hero-subline-roots">
              COCINA CRIOLLA &nbsp;/&nbsp; BARRA PERUANA &nbsp;/&nbsp; DULCES DE CASA
            </div>
          </div>

          <div className="hero-image-card">
            <img
              src={HERO_FOOD_IMAGE}
              alt="Lomo saltado al wok tradicional"
              className="hero-food-img"
              decoding="async"
            />
            <div className="hero-float-badge-card">
              <strong className="badge-title">EL SABOR DE LO NUESTRO</strong>
              <p>Lomo saltado al wok, como manda la tradición.</p>
            </div>
          </div>
        </div>

        <div className="cenefa-diamonds-ribbon" aria-hidden="true">
          <span>◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇</span>
        </div>

        <div className="hero-features-bar-wrap">
          <div className="container">
            <div className="hero-features-bar">
              {['Ingredientes peruanos', 'Recetas con historia', 'Hecho al momento', 'Hospitalidad de corazón'].map((txt, i) => (
                <div key={i} className="feature-item">
                  <span className="feature-diamond">✦</span>
                  <span>{txt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN NUESTRA HISTORIA */}
      <section id="historia" className="section-story">
        <div className="container">
          <div className="story-split-grid">
            <div className="story-image-wrap">
              <img
                src={STORY_IMAGE}
                alt="Nuestra cocina y raíces peruanas"
                className="story-img"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="story-content-card">
              <span className="section-tag-gold">NUESTRA ESCENCIA</span>
              <h2>Hay historias que solo se<br />cuentan en la mesa.</h2>
              <p className="story-lead-p">
                En Saqsaykuy cocinamos como nos enseñaron en casa: con amor y una gran pasión.
              </p>
              <p className="story-body-p">
                Costa, sierra y selva se encuentran en una carta que celebra nuestras raíces. Cada plato es una invitación a volver a lo que nos une.
              </p>
              <button
                type="button"
                className="btn-story-wine-link"
                onClick={() => goToMenu('todos')}
              >
                Conoce nuestra historia &nbsp;↗
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAVORITOS DE LA CASA */}
      <section className="section-featured">
        <div className="container">
          <div className="section-title-split-row">
            <div>
              <span className="section-tag-gold">SABORES QUE NOS REPRESENTAN</span>
              <h2>Los de siempre. Como nunca.</h2>
            </div>
            <button
              type="button"
              className="btn-ver-toda-carta-link"
              onClick={() => goToMenu('todos')}
            >
              Ver toda la carta &nbsp;→
            </button>
          </div>

          <div className="featured-dishes-grid">
            {products.slice(0, 3).map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                variant="showcase"
                onReserve={openNewBooking}
              />
            ))}
          </div>

          {/* INSPIRACIÓN DEL CHEF (CONSUMO DE API EXTERNA THEMEALDB VIA AXIOS) */}
          <div className="chef-api-banner">
            <img
              src={chefInspiration.thumbnail}
              alt={chefInspiration.title}
              className="chef-api-thumb"
              loading="lazy"
              decoding="async"
            />
            <div className="chef-api-text">
              <span className="ext-api-badge">SUGERENCIA EXTERNA DEL CHEF · {chefInspiration.source}</span>
              <h3>{chefInspiration.title}</h3>
              <p>
                {chefInspiration.category} ({chefInspiration.area}) — {chefInspiration.pairing}
              </p>
            </div>
            <button type="button" className="btn-story-wine-link" onClick={openNewBooking}>
              Reservar mesa &nbsp;→
            </button>
          </div>
        </div>
      </section>

      {/* BANNER COCTELERÍA */}
      <section id="cocteleria" className="section-cocktails-banner">
        <div className="container">
          <div className="cocktail-split-box">
            <div className="cocktail-photo">
              <img
                src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80"
                alt="Pisco Sour"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="cocktail-info">
              <span className="cocktail-eyebrow">BAR &amp; COCTELERÍA DE AUTOR</span>
              <h2>Para brindar siempre hay motivos.</h2>
              <p>
                Piscos de bodegas artesanales del sur, macerados con hierbas andinas y frutas frescas para celebrar la sobremesa.
              </p>
              <div className="cocktail-btn-row">
                <button
                  type="button"
                  className="btn-cocktail-pill"
                  onClick={() => goToMenu('bebidas')}
                >
                  Ver coctelería en la carta
                </button>
                <button
                  type="button"
                  className="btn-cocktail-reserve"
                  onClick={openNewBooking}
                >
                  Reservar en el bar
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POSTRES */}
      <section className="section-dessert-spotlight">
        <div className="container">
          <div className="dessert-split-row">
            <div className="dessert-text-box">
              <span className="section-pill">DULCE TRADICIÓN</span>
              <h2>Siempre queda lugar para un suspiro.</h2>
              <p>
                Nuestros postres rinden culto a la repostería criolla y cusqueña: manjar blanco cocido a fuego lento, miel de higos y cacao andino.
              </p>
              <button
                type="button"
                className="btn-reserve-inline"
                onClick={() => goToMenu('postres')}
              >
                Ver carta de postres &nbsp;→
              </button>
            </div>
            <div className="dessert-img-box">
              <img
                src="https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80"
                alt="Suspiro a la limeña"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* AMBIENTES (CON CLIMA EN VIVO DE BARRANCO VIA OPEN-METEO AXIOS) */}
      <section id="ambientes" className="section-ambientes">
        <div className="container">
          <div className="ambientes-header">
            <span className="section-pill">NUESTROS ESPACIOS</span>
            <h2>Ven por el sabor. Quédate por la mesa.</h2>
            <p>
              Tres atmósferas distintas diseñadas para vivir momentos memorables.{' '}
              <strong className="weather-inline-tip">
                {weather.icon} Hoy en {weather.location}: {weather.temperature}°C ({weather.label}) — {weather.recommendation}
              </strong>
            </p>
          </div>

          <div className="ambientes-cards-row">
            {AMBIENTES_DATA.map((amb, i) => (
              <div key={i} className="amb-card">
                <div className="amb-img">
                  <img src={amb.img} alt={amb.name} loading="lazy" decoding="async" />
                </div>
                <div className="amb-info">
                  <div className="amb-top">
                    <h3>{amb.name}</h3>
                    <span className="zone-pill">{amb.zone}</span>
                  </div>
                  <p>{amb.desc}</p>
                  <button type="button" className="btn-book-amb" onClick={openNewBooking}>
                    {amb.btn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIO */}
      <section className="section-testimonial">
        <div className="container">
          <div className="testimonial-card-center">
            <div className="stars-row">★★★★★</div>
            <blockquote className="testimonial-quote">
              “El lomo saltado tiene ese toque ahumado perfecto y la chicha morada es de verdad. Un lugar al que siempre quiero volver.”
            </blockquote>
            <span className="testimonial-author">— Carlos M., comensal frecuente</span>
          </div>
        </div>
      </section>

      {/* BANNER FINAL CTA */}
      <section className="section-final-cta">
        <div className="container">
          <div className="final-cta-split-card">
            <div className="cta-left-text">
              <span className="section-pill-gold">TE ESPERAMOS</span>
              <h2>Tu mesa te espera.<br />Un lugar en casa.</h2>
              <p>Reserva con anticipación y déjanos atenderte con la calidez de siempre.</p>
            </div>
            <div className="cta-right-btn">
              <button
                type="button"
                className="btn-reserve-gold-large"
                onClick={openNewBooking}
              >
                Reservar ahora
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
