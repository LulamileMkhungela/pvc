import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { get } from '../utils/api.js';
import { formatPrice } from '../utils/format.js';
import { IconCheckCircle } from '../components/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import '../styles/shop.css';

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const ref = params.get('ref');
  const [order, setOrder] = useState(null);
  const { clear } = useCart();

  useEffect(() => { clear(); }, []); // eslint-disable-line

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!ref) return;
      try {
        const res = await get(`/api/orders/${encodeURIComponent(ref)}`);
        if (alive) setOrder(res.order);
      } catch { /* ignore */ }
    }
    load();
    return () => { alive = false; };
  }, [ref]);

  return (
    <div className="order-confirmation">
      <div className="container">
        <div className="order-success-banner">
          <div className="order-success-icon"><IconCheckCircle size={36} /></div>
          <p className="section-label centered">Payment received</p>
          <h1>Thank you for your payment</h1>
          <p>Your payment was completed successfully. We're preparing your Plainview order now.</p>
          {ref && <div className="order-ref">Order reference: <strong>{ref}</strong></div>}
          {order && <p style={{ marginTop: '16px', fontSize: '15px', color: 'var(--ink-500)' }}>Total paid: <strong style={{ color: 'var(--green-900)' }}>{formatPrice(order.totalCents)}</strong></p>}
        </div>
        <div className="order-actions">
          {ref ? <Link to={`/order/${encodeURIComponent(ref)}`} className="btn btn-primary">View order details</Link> : <Link to="/shop" className="btn btn-primary">Continue shopping</Link>}
          <Link to="/shop" className="btn btn-outline">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
