import React from 'react';
import './SubscriptionsStyle.css';

const HomePage = () => {
  return (
    <main style={{ padding: '5px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h1 style={{ textAlign: 'left', fontSize: '2.2rem' }}>PAYMENT</h1>
      <div className="payment-container">
        <button className="make-payment-button">
          <a href="/payment" style={{ textDecoration: 'none', color: 'black' }}>Make Payment</a>
        </button>
        <button className="payment-options-button">Payment options</button>
        <button className="subscriptions-button">Subscriptions</button>
      </div>
    </main>
  );
};

export default HomePage;
