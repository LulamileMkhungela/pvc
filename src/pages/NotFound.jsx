import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/pages.css';

export default function NotFound() {
  return (
    <div className="not-found-page">
      <section className="shop-section">
        <div className="container">
          <div className="cart-empty" style={{ maxWidth: '720px', margin: '40px auto' }}>
            <p className="section-label centered">Page not found</p>
            <h2 style={{ fontSize: '42px', marginTop: '10px' }}>This page doesn't exist.</h2>
            <p>The page you're looking for may have been moved. Let's get you back on track.</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/" className="btn btn-primary">Go Home</Link>
              <Link to="/shop" className="btn btn-outline">Visit the Shop</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
