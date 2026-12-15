import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '../styles/shop.css';

export default function PaymentFailed() {
  const [params] = useSearchParams();
  const ref = params.get('ref');
  return (
    <div className="order-confirmation">
      <div className="container">
        <div className="order-success-banner">
          <div className="order-success-icon failed">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>
          </div>
          <p className="section-label centered">Payment unsuccessful</p>
          <h1>Payment could not be completed</h1>
          <p>Unfortunately your payment did not go through. No money was collected. Please try again or choose cash or card on delivery at checkout.</p>
          {ref && <div className="order-ref">Order reference: <strong>{ref}</strong></div>}
        </div>
        <div className="order-actions">
          {ref && <Link to={`/order/${encodeURIComponent(ref)}`} className="btn btn-primary">View order</Link>}
          <Link to="/checkout" className="btn btn-outline">Try checkout again</Link>
          <Link to="/shop" className="btn btn-ghost">Return to shop</Link>
        </div>
      </div>
    </div>
  );
}
