import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { get } from '../utils/api.js';
import { formatPrice, formatDate } from '../utils/format.js';
import { useCart } from '../context/CartContext.jsx';
import { IconCheckCircle } from '../components/Icons.jsx';
import { useSchool } from '../context/SchoolContext.jsx';
import '../styles/shop.css';

function StatusIcon({ status, paymentStatus }) {
  const ok = paymentStatus === 'paid' || paymentStatus === 'pay-on-delivery' || status === 'confirmed';
  const failed = paymentStatus === 'failed' || status === 'payment-failed' || status === 'cancelled';
  if (failed) {
    return <div className="order-success-icon failed"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg></div>;
  }
  if (ok) return <div className="order-success-icon"><IconCheckCircle size={36} /></div>;
  return <div className="order-success-icon pending"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 7v5l3 3"/></svg></div>;
}

export default function OrderConfirmation() {
  const { ref } = useParams();
  const [searchParams] = useSearchParams();
  const placed = searchParams.get('placed') === '1';
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { clear } = useCart();
  const { contact, campus } = useSchool();

  useEffect(() => { clear(); }, []); // eslint-disable-line

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      try {
        const res = await get(`/api/orders/${encodeURIComponent(ref)}`);
        if (!alive) return;
        setOrder(res.order);
      } catch (e) {
        if (!alive) return;
        setError(e.message || 'Order not found.');
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => { alive = false; };
  }, [ref]);

  if (loading) return <div className="container" style={{ padding: '80px 0', color: 'var(--ink-500)' }}>Loading order...</div>;
  if (error || !order) {
    return (
      <div className="container" style={{ padding: '80px 0' }}>
        <div className="cart-empty">
          <h2>Order not found</h2>
          <p>We couldn't find this order. Please check your reference number.</p>
          <Link to="/shop" className="btn btn-primary">Go to shop</Link>
        </div>
      </div>
    );
  }

  const paid = order.paymentStatus === 'paid';
  const isPayAtSchool = order.paymentMethod === 'pay_at_school';
  const isCod = order.paymentMethod === 'cod';
  const cod = order.paymentStatus === 'pay-on-delivery' || ((isCod || isPayAtSchool) && order.status === 'confirmed');
  const failed = order.paymentStatus === 'failed' || order.status === 'cancelled';
  const pending = !paid && !cod && !failed;

  let title = 'Order received';
  let message = 'Thank you for your order. We have received it and will be in touch shortly.';
  if (paid) { title = 'Payment successful'; message = 'Thank you! Your payment has been received and your order is confirmed.'; }
  if (cod && isPayAtSchool) { title = 'Order confirmed'; message = 'Thank you! Your order is confirmed. We’ll get it ready for collection — you can pay at school with your bank card or cash when you collect.'; }
  else if (cod) { title = 'Order confirmed'; message = 'Thank you! Your order is confirmed. Please have payment ready when you receive or collect it.'; }
  if (failed) { title = 'Payment not completed'; message = 'Your payment was not completed. Your order was saved — you can try again or contact us for help.'; }
  if (pending && order.paymentMethod === 'yoco') { title = 'Awaiting payment'; message = 'Your order has been created. If you completed payment, it may take a moment to confirm.'; }

  const paymentMethodLabel = order.paymentMethod === 'yoco'
    ? 'Yoco (Online payment)'
    : order.paymentMethod === 'pay_at_school'
    ? 'Pay at school (card or cash) on collection'
    : 'Cash or card on delivery';
  const paymentStatusLabel = order.paymentStatus === 'pay-on-delivery'
    ? (isPayAtSchool ? 'Pay at school on collection' : 'Pay on delivery/collection')
    : order.paymentStatus;
  const collectionLabel = `Campus collection (${campus.label})`;

  return (
    <div className="order-confirmation">
      <div className="container">
        <div className="order-success-banner">
          <StatusIcon status={order.status} paymentStatus={order.paymentStatus} />
          <p className="section-label centered" style={{ justifyContent: 'center' }}>{placed ? 'Order placed' : 'Order details'}</p>
          <h1>{title}</h1>
          <p>{message}</p>
          <div className="order-ref">Order reference: <strong>{order.ref}</strong></div>
        </div>

        <div className="order-detail-grid">
          <div className="order-card">
            <h2>Items ordered</h2>
            <div className="order-items-list">
              {order.items.map((item, idx) => (
                <div className="order-item-row" key={idx}>
                  <div>
                    <p className="name">{item.name}</p>
                    <p className="meta">Qty: {item.qty}{item.size ? ` · Size: ${item.size}` : ''}{item.variant ? ` · ${item.variant}` : ''}</p>
                  </div>
                  <div className="price">{formatPrice(item.lineTotalCents)}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '16px', paddingTop: '8px' }}>
              <div className="order-line"><span>Subtotal</span><span>{formatPrice(order.subtotalCents)}</span></div>
              <div className="order-line"><span>{order.delivery.method === 'collection' ? 'Collection' : 'Delivery'}</span><span>{order.shippingCents === 0 ? 'Free' : formatPrice(order.shippingCents)}</span></div>
              <div className="order-line total"><span>Total</span><span>{formatPrice(order.totalCents)}</span></div>
            </div>
          </div>

          <div className="order-card">
            <h2>Order details</h2>
            <div className="order-line"><span>Reference</span><span>{order.ref}</span></div>
            <div className="order-line"><span>Date</span><span>{formatDate(order.createdAt)}</span></div>
            <div className="order-line"><span>Payment method</span><span>{paymentMethodLabel}</span></div>
            <div className="order-line"><span>Payment status</span><span style={{ fontWeight: 700, color: paid ? 'var(--success)' : failed ? 'var(--danger)' : 'var(--ink)' }}>{paymentStatusLabel}</span></div>
            <div className="order-line"><span>Delivery method</span><span>{order.delivery.method === 'collection' ? collectionLabel : 'Delivery'}</span></div>
            {order.delivery.method === 'collection' && order.delivery.address?.collectionDate && (
              <div className="order-line"><span>Collection date</span><span>{new Date(order.delivery.address.collectionDate + 'T00:00:00').toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
            )}
            {order.delivery.method === 'delivery' && order.delivery.address && (
              <div className="order-line">
                <span>Deliver to</span>
                <span>{order.delivery.address.street}{order.delivery.address.suburb ? `, ${order.delivery.address.suburb}` : ''}<br />{order.delivery.address.city}, {order.delivery.address.province} {order.delivery.address.postalCode}</span>
              </div>
            )}
            <div className="order-line"><span>Contact</span><span>{order.customer.name}<br />{order.customer.email}<br />{order.customer.phone}</span></div>

            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--line)' }}>
              <h2 style={{ border: 0, padding: 0, marginBottom: '14px' }}>What happens next</h2>
              <div className="order-next-steps">
                {cod && isPayAtSchool && (
                  <>
                    <div className="order-next-step"><span className="step-num">1</span><span>We confirm your order and prepare your items.</span></div>
                    <div className="order-next-step"><span className="step-num">2</span><span>We’ll have it ready for collection at the {campus.label} campus on your selected date.</span></div>
                    <div className="order-next-step"><span className="step-num">3</span><span>Pay at school with your <strong>bank card or cash</strong> when you collect.</span></div>
                  </>
                )}
                {cod && !isPayAtSchool && (
                  <>
                    <div className="order-next-step"><span className="step-num">1</span><span>We confirm your order and prepare your items.</span></div>
                    <div className="order-next-step"><span className="step-num">2</span><span>{order.delivery.method === 'collection' ? `We’ll notify you when it’s ready for collection at the ${campus.label} campus.` : 'We arrange delivery to your address.'}</span></div>
                    <div className="order-next-step"><span className="step-num">3</span><span>Pay with cash or card when you {order.delivery.method === 'collection' ? 'collect' : 'receive'} your order.</span></div>
                  </>
                )}
                {paid && (
                  <>
                    <div className="order-next-step"><span className="step-num">1</span><span>Your payment has been received and your order is confirmed.</span></div>
                    <div className="order-next-step"><span className="step-num">2</span><span>We prepare your items.</span></div>
                    <div className="order-next-step"><span className="step-num">3</span><span>{order.delivery.method === 'collection' ? `We’ll contact you when it’s ready for collection at the ${campus.label} campus.` : 'We deliver to your address (usually 2–5 working days).'}</span></div>
                  </>
                )}
                {pending && !cod && (
                  <>
                    <div className="order-next-step"><span className="step-num">1</span><span>If you haven't completed payment yet, you can return to the shop and place your order again.</span></div>
                    <div className="order-next-step"><span className="step-num">2</span><span>If you paid and see this page, refresh in a moment.</span></div>
                  </>
                )}
                {failed && (
                  <div className="order-next-step"><span className="step-num">!</span><span>The payment was not completed. No money was collected. You can place a new order or contact us on WhatsApp for help.</span></div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="order-actions">
          <Link to="/shop" className="btn btn-primary">Continue Shopping</Link>
          <Link to="/" className="btn btn-outline">Back to Home</Link>
          <a href={`${contact.whatsappLink}?text=${encodeURIComponent(`Hi Plainview, I need help with my order ${order.ref}.`)}`} target="_blank" rel="noreferrer" className="btn btn-ghost">WhatsApp about this order</a>
        </div>
      </div>
    </div>
  );
}
