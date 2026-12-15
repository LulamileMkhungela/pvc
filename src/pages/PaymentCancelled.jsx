import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '../styles/shop.css';

export default function PaymentCancelled() {
  const [params] = useSearchParams();
  const ref = params.get('ref');
  return (
    <div className="order-confirmation">
      <div className="container">
        <div className="order-success-banner">
          <div className="order-success-icon pending">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
          </div>
          <p className="section-label centered">Payment cancelled</p>
          <h1>Payment was cancelled</h1>
          <p>No payment was taken. Your order has been saved, but it is not paid yet. If you'd like, you can place a new order or contact us for help.</p>
          {ref && <div className="order-ref">Order reference: <strong>{ref}</strong></div>}
        </div>
        <div className="order-actions">
          {ref && <Link to={`/order/${encodeURIComponent(ref)}`} className="btn btn-primary">View order</Link>}
          <Link to="/shop" className="btn btn-outline">Return to shop</Link>
          <a href="https://wa.me/27797048825" target="_blank" rel="noreferrer" className="btn btn-ghost">WhatsApp us</a>
        </div>
      </div>
    </div>
  );
}
