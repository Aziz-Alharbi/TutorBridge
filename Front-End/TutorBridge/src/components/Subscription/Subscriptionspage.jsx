import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SubscriptionsStyle.css';

const SubscriptionsPage = () => {
  const navigate = useNavigate(); // Hook for navigation

  return (
    <main style={{ padding: '5px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h1 style={{ textAlign: 'left', fontSize: '2.2rem' }}>PAYMENT</h1>

      <div className="payment-container">
        <button className="subscriptions-button" onClick={() => navigate('/subscriptions/options')}>
          Subscriptions
        </button>
        <button className="make-payment-button" onClick={() => window.location.href = '/Paymentpage'}>
          Make Payment
        </button>
        <button className="payment-options-button">Payment options</button>
      </div>
    </main>
  );
};

export default SubscriptionsPage;
