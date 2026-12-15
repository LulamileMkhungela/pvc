import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { get, post } from '../utils/api.js';
import { formatPrice } from '../utils/format.js';
import '../styles/shop.css';

export default function PaymentDemo() {
  const [searchParams] = useSearchParams();
  const ref = searchParams.get('ref');
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!ref) { setError('Missing order reference.'); setLoading(false); return; }
      try {
        const res = await get(`/api/orders/${encodeURIComponent(ref)}`);
        if (!alive) return;
        setOrder(res.order);
      } catch (e) {
        if (!alive) return;
        setError(e.message || 'Could not load order.');
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => { alive = false; };
  }, [ref]);

  async function complete(outcome) {
    if (!ref) return;
    setBusy(true);
    setError('');
    try {
      await post('/api/payments/demo/complete', { ref, outcome });
      if (outcome === 'success') navigate(`/payment/success?ref=${encodeURIComponent(ref)}`);
      else if (outcome === 'failed') navigate(`/payment/failed?ref=${encodeURIComponent(ref)}`);
      else navigate(`/payment/cancelled?ref=${encodeURIComponent(ref)}`);
    } catch (e) {
      setError(e.message || 'Something went wrong.');
      setBusy(false);
    }
  }

  if (loading) return <div className="container" style={{ padding: '80px 0', color: 'var(--ink-500)' }}>Loading checkout...</div>;

  return (
    <div className="payment-demo-page">
      <section className="shop-section">
        <div className="container" style={{ maxWidth: '760px' }}>
          <div className="demo-checkout-card">
            <div className="demo-checkout-header">
              <div className="demo-yoco-mark">
                <span className="demo-yoco-dot"></span>
                <span className="demo-yoco-word">Yoco</span>
                <span className="demo-mode-pill">Demo checkout</span>
              </div>
              <p className="demo-checkout-sub">Secure payment simulation</p>
            </div>

            {error && <div className="notice notice-error" style={{ marginBottom: '20px' }}>{error}</div>}

            {order && (
              <>
                <div className="demo-merchant">
                  <span className="demo-merchant-label">Paying</span>
                  <span className="demo-merchant-name">Plainview College</span>
                </div>

                <div className="demo-amount">
                  <span className="demo-amount-label">Amount due</span>
                  <span className="demo-amount-value">{formatPrice(order.totalCents)}</span>
                </div>

                <div className="demo-order-mini">
                  <div className="demo-order-row"><span>Order reference</span><strong>{order.ref}</strong></div>
                  <div className="demo-order-row"><span>Customer</span><span>{order.customer.name}</span></div>
                  <div className="demo-order-row"><span>Email</span><span>{order.customer.email}</span></div>
                  <div className="demo-order-row"><span>Items</span><span>{order.items.length} item{order.items.length === 1 ? '' : 's'}</span></div>
                </div>

                <div className="demo-card-form">
                  <div className="field">
                    <label className="field-label">Card number (demo)</label>
                    <input type="text" value="4111 1111 1111 1111" readOnly tabIndex={-1} style={{ background: '#F7F7F5', color: '#666' }} />
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label className="field-label">Expiry</label>
                      <input type="text" value="12/28" readOnly tabIndex={-1} style={{ background: '#F7F7F5', color: '#666' }} />
                    </div>
                    <div className="field">
                      <label className="field-label">CVV</label>
                      <input type="text" value="123" readOnly tabIndex={-1} style={{ background: '#F7F7F5', color: '#666' }} />
                    </div>
                  </div>
                </div>

                <div className="notice notice-warn" style={{ marginBottom: '24px' }}>
                  <strong>Demo mode:</strong> This is a simulated Yoco checkout for testing the full order flow in this environment.
                  In production, set <code>YOCO_SECRET_KEY</code> on the server to redirect customers to Yoco's real secure checkout.
                </div>

                <button className="btn btn-primary btn-block" style={{ minHeight: '54px', marginBottom: '12px' }} onClick={() => complete('success')} disabled={busy}>
                  {busy ? 'Processing...' : `Pay ${formatPrice(order.totalCents)}`}
                </button>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => complete('cancel')} disabled={busy}>Cancel</button>
                  <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => complete('failed')} disabled={busy}>Simulate failed payment</button>
                </div>
              </>
            )}

            {!order && !loading && (
              <div style={{ padding: '24px 0' }}>
                <p style={{ marginBottom: '16px', color: 'var(--ink-700)' }}>We couldn't load this checkout.</p>
                <Link to="/shop" className="btn btn-primary">Return to shop</Link>
              </div>
            )}

            <p className="demo-checkout-footer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ verticalAlign: 'middle', marginRight: '6px' }}><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/></svg>
              Powered by Yoco (demo) · Plainview College
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
