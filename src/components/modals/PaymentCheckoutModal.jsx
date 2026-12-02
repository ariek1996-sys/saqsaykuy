'use client';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { TABLES } from '../../reservations.mjs';
import { prettyDate, formatSoles } from '../../data/constants.js';
import { selectRestaurantSettings } from '../../store/operationsSlice.js';
import ModalShell from '../ui/ModalShell.jsx';

export default function PaymentCheckoutModal({ draft, onPaymentSuccess, onBack, onClose }) {
  const settings = useSelector(selectRestaurantSettings);
  const initialMethod = settings.acceptYape ? 'yape' : settings.acceptCard ? 'tarjeta' : 'efectivo';
  const [method, setMethod] = useState(initialMethod);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [opCode, setOpCode] = useState('');
  const [cardName, setCardName] = useState(draft.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const tableObj = TABLES.find((t) => t.id === Number(draft.table));
  const depositFormatted = formatSoles(settings.depositAmount);

  function handleProcessPayment(e) {
    e.preventDefault();
    setProcessing(true);
    setError('');

    setTimeout(async () => {
      try {
        await onPaymentSuccess({
          method:
            method === 'yape'
              ? 'Yape / Plin'
              : method === 'tarjeta'
              ? 'Tarjeta Débito/Crédito'
              : 'Pago en Local',
          amount: depositFormatted,
          transactionId: 'SAQ-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
          date: new Date().toLocaleDateString('es-PE')
        });
      } catch (err) {
        setError(err.message || 'No se pudo completar la reserva.');
      } finally {
        setProcessing(false);
      }
    }, 900);
  }

  return (
    <ModalShell
      onClose={onClose}
      cardClassName="payment-checkout-card"
      eyebrow="❖ PASARELA SEGURA · SAQSAYKUY"
      title="Garantía de Reserva"
      subtitle="Para asegurar tu mesa solicitamos un adelanto reembolsable en tu cuenta final."
    >
      <div className="reservation-summary-card">
        <div className="sum-line">
          <span>Titular:</span> <strong>{draft.name}</strong>
        </div>
        <div className="sum-line">
          <span>Fecha y Hora:</span>{' '}
          <strong>
            {prettyDate(draft.date)} · {draft.time} hs
          </strong>
        </div>
        <div className="sum-line">
          <span>Mesa asignada:</span>{' '}
          <strong>
            Mesa {draft.table} ({tableObj?.zone}) · {draft.guests} personas
          </strong>
        </div>
        <div className="sum-divider" />
        <div className="sum-line total">
          <span>Monto de Garantía:</span>
          <strong className="amount-gold">{depositFormatted}</strong>
        </div>
        <small className="sum-note">
          * Descontado al 100% de tu consumo al momento de pagar tu cuenta en el restaurante.
        </small>
      </div>

      <div className="payment-tabs-row">
        {settings.acceptYape && (
          <button
            type="button"
            className={`pay-method-btn ${method === 'yape' ? 'active' : ''}`}
            onClick={() => setMethod('yape')}
          >
            Yape / Plin
          </button>
        )}
        {settings.acceptCard && (
          <button
            type="button"
            className={`pay-method-btn ${method === 'tarjeta' ? 'active' : ''}`}
            onClick={() => setMethod('tarjeta')}
          >
            Tarjeta Visa / Mastercard
          </button>
        )}
        {settings.acceptCash && (
          <button
            type="button"
            className={`pay-method-btn ${method === 'efectivo' ? 'active' : ''}`}
            onClick={() => setMethod('efectivo')}
          >
            Pago en Local
          </button>
        )}
      </div>

      <form onSubmit={handleProcessPayment} className="checkout-form">
        {method === 'yape' && (
          <div className="yape-content-box">
            <div className="qr-card">
              <div className="qr-graphic">
                <span>
                  ■ ■ ■ ■ ■
                  <br />■ □ ■ □ ■
                  <br />■ ■ ■ ■ ■
                </span>
              </div>
              <div className="qr-info">
                <p>Escanea el código QR o transfiere al número:</p>
                <strong className="yape-phone">{settings.yapeNumber}</strong>
                <small>Titular: Restaurante {settings.name} S.A.C.</small>
              </div>
            </div>
            <div className="form-field full">
              <label>Código de Operación o últimos 4 dígitos:</label>
              <input
                type="text"
                required
                placeholder="Ej. 849302"
                value={opCode}
                onChange={(e) => setOpCode(e.target.value)}
              />
            </div>
          </div>
        )}

        {method === 'tarjeta' && (
          <div className="card-payment-grid">
            <div className="form-field full">
              <label>Nombre del Titular de la Tarjeta</label>
              <input
                type="text"
                required
                placeholder="Como figura en la tarjeta"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
              />
            </div>
            <div className="form-field full">
              <label>Número de Tarjeta</label>
              <input
                type="text"
                required
                maxLength={19}
                placeholder="4557 •••• •••• 9012"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Vencimiento (MM/AA)</label>
              <input
                type="text"
                required
                maxLength={5}
                placeholder="12/28"
                value={cardExp}
                onChange={(e) => setCardExp(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>CVV</label>
              <input
                type="password"
                required
                maxLength={4}
                placeholder="123"
                value={cardCvv}
                onChange={(e) => setCardCvv(e.target.value)}
              />
            </div>
          </div>
        )}

        {method === 'efectivo' && (
          <div className="cash-policy-box">
            <p>
              ✓ <strong>Compromiso de Asistencia:</strong> Tu mesa quedará bloqueada en la agenda del restaurante.
              Te solicitamos llegar dentro de los primeros {settings.toleranceMinutes} minutos de tolerancia para validar tu reserva.
            </p>
          </div>
        )}

        {error && <div className="error-alert">{error}</div>}

        <div className="checkout-actions-row">
          <button type="button" className="btn-action-cancel" onClick={onBack} disabled={processing}>
            ← Volver
          </button>
          <button type="submit" className="btn-pay-submit" disabled={processing}>
            {processing ? 'Procesando Pago Seguro…' : `Pagar ${depositFormatted} y Confirmar`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
