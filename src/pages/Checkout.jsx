import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { post } from '../utils/api.js';
import { useSchool } from '../context/SchoolContext.jsx';
import { IconShield, IconStore, IconTruck } from '../components/Icons.jsx';
import '../styles/shop.css';

const initialCustomer = { name: '', email: '', phone: '' };
const initialAddress = { street: '', suburb: '', city: '', province: '', postalCode: '' };

export default function Checkout() {
  const { items, subtotalCents, clear } = useCart();
  const { campus, division, brandName } = useSchool();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(initialCustomer);
  const [deliveryMethod, setDeliveryMethod] = useState('collection');
  const [address, setAddress] = useState(initialAddress);
  const [notes, setNotes] = useState('');
  const [collectionDate, setCollectionDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('yoco');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (error) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [error]);

  function addBusinessDays(start, days) {
    const d = new Date(start);
    d.setHours(0, 0, 0, 0);
    let added = 0;
    while (added < days) {
      d.setDate(d.getDate() + 1);
      const day = d.getDay();
      if (day !== 0 && day !== 6) added++;
    }
    return d;
  }
  function isWeekend(isoDate) {
    if (!isoDate) return false;
    const d = new Date(isoDate + 'T00:00:00');
    const day = d.getDay();
    return day === 0 || day === 6;
  }
  const minCollectionDate = useMemo(() => {
    return addBusinessDays(new Date(), 3).toISOString().slice(0, 10);
  }, []);
  const minCollectionLabel = useMemo(() => {
    const d = new Date(minCollectionDate + 'T00:00:00');
    return d.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }, [minCollectionDate]);

  const shippingCents = useMemo(() => {
    if (deliveryMethod === 'collection') return 0;
    if (subtotalCents >= 150000) return 0;
    return subtotalCents > 0 ? 12000 : 0;
  }, [deliveryMethod, subtotalCents]);
  const totalCents = subtotalCents + shippingCents;

  function setCust(field, value) { setCustomer(p => ({ ...p, [field]: value })); }
  function setAddr(field, value) { setAddress(p => ({ ...p, [field]: value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (items.length === 0) { setError('Your cart is empty.'); return; }
    if (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim()) {
      setError('Please fill in your full name, email address and phone number.'); return;
    }
    const nameTrim = customer.name.trim();
    if (nameTrim.length < 2 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nameTrim) || (nameTrim.match(/[A-Za-zÀ-ÿ]/g) || []).length < 2) {
      setError('Please enter your full name (name and surname).'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) { setError('Please enter a valid email address (e.g. name@example.com).'); return; }
    const phoneDigits = customer.phone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) { setError('Please enter a valid phone number (7–15 digits).'); return; }
    if (deliveryMethod === 'delivery') {
      if (!address.street.trim() || !address.city.trim() || !address.province.trim() || !address.postalCode.trim()) {
        setError('Please complete your delivery address.'); return;
      }
      if (address.street.trim().length < 5) { setError('Please enter a full street address.'); return; }
      if ((address.city.trim().match(/[A-Za-z]/g) || []).length < 2) { setError('Please enter a valid city/town name.'); return; }
      if (!/^\d{4,6}$/.test(address.postalCode.trim())) { setError('Please enter a valid postal code.'); return; }
    }
    if (deliveryMethod === 'collection') {
      if (!collectionDate) {
        setError('Please select a collection date.'); return;
      }
      if (isWeekend(collectionDate)) {
        setError('Please select a weekday (Monday to Friday). Saturday and Sunday are not available for collection.'); return;
      }
      if (collectionDate < minCollectionDate) {
        setError(`Collection date must be on or after ${minCollectionLabel} (3 business days from today).`); return;
      }
    }
    if (paymentMethod === 'pay_at_school' && deliveryMethod !== 'collection') {
      setError('Pay at school is available for campus collection. Please choose collection, or select another payment method.'); return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        customer,
        delivery: {
          method: deliveryMethod,
          address: deliveryMethod === 'delivery' ? address : null,
          notes,
          collectionDate: deliveryMethod === 'collection' ? collectionDate : null,
        },
        items: items.map(i => ({ productId: i.productId, qty: i.qty, size: i.size, variant: i.variant })),
        paymentMethod,
        notes: [notes, deliveryMethod === 'collection' ? `Collection date: ${collectionDate}` : '', `Campus: ${campus.label}`, `School: ${division === 'highschool' ? 'High School' : 'College'}`].filter(Boolean).join(' | '),
        campus: campus.id,
        division,
      };

      const created = await post('/api/orders', orderPayload);
      const order = created.order;

      if (paymentMethod === 'cod' || paymentMethod === 'pay_at_school') {
        const confirmed = await post('/api/payments/cod/confirm', { ref: order.ref, method: paymentMethod });
        clear();
        navigate(`/order/${encodeURIComponent(confirmed.order.ref)}?placed=1`);
        return;
      }

      const yoco = await post('/api/payments/yoco/create', { ref: order.ref });
      if (yoco.redirectUrl) { window.location.href = yoco.redirectUrl; return; }
      navigate(`/order/${encodeURIComponent(order.ref)}`);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <section className="page-hero">
          <div className="container">
            <p className="section-label">Checkout</p>
            <h1>Checkout</h1>
            <p>Your cart is empty. Add some items before checking out.</p>
          </div>
        </section>
        <section className="shop-section">
          <div className="container">
            <div className="cart-empty">
              <h2>Your cart is empty</h2>
              <p>Browse the shop to add uniforms, stationery and more.</p>
              <Link to="/shop" className="btn btn-primary">Go to shop</Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link><span className="sep">/</span>
            <Link to="/shop">Shop</Link><span className="sep">/</span>
            <Link to="/cart">Cart</Link><span className="sep">/</span>
            <span className="current">Checkout</span>
          </div>
          <p className="section-label">Secure checkout</p>
          <h1>Checkout</h1>
          <p>Complete your details and choose how you'd like to receive and pay for your order.</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <form className="checkout-layout" onSubmit={handleSubmit}>
            <div className="checkout-main">
              {error && <div className="notice notice-error" style={{ marginBottom: '20px' }}>{error}</div>}

              <div className="checkout-panel">
                <h2>Contact details</h2>
                <p className="checkout-panel-lead">We'll use this for your order confirmation and updates.</p>
                <div className="field">
                  <label className="field-label" htmlFor="name">Full name <span className="req">*</span></label>
                  <input id="name" type="text" value={customer.name} onChange={e => setCust('name', e.target.value)} placeholder="e.g. Thandi Mokoena" required autoComplete="name" />
                </div>
                <div className="field-row">
                  <div className="field">
                    <label className="field-label" htmlFor="email">Email address <span className="req">*</span></label>
                    <input id="email" type="email" value={customer.email} onChange={e => setCust('email', e.target.value)} placeholder="you@example.com" required autoComplete="email" />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="phone">Phone number <span className="req">*</span></label>
                    <input id="phone" type="tel" value={customer.phone} onChange={e => setCust('phone', e.target.value)} placeholder="e.g. 079 123 4567" required autoComplete="tel" />
                  </div>
                </div>
              </div>

              <div className="checkout-panel">
                <h2>Delivery or collection</h2>
                <p className="checkout-panel-lead">Collect at the {campus.label} campus for free, or get delivery to your address.</p>
                <div className="delivery-options">
                  <label className={`delivery-option ${deliveryMethod === 'collection' ? 'selected' : ''}`}>
                    <input type="radio" name="deliveryMethod" value="collection" checked={deliveryMethod === 'collection'} onChange={() => { setDeliveryMethod('collection'); if (paymentMethod === 'cod' && deliveryMethod === 'delivery') {} }} />
                    <div>
                      <strong><span style={{ display: 'inline-flex', verticalAlign: 'middle', marginRight: '8px' }}><IconStore size={16} /></span>Campus collection (Free)</strong>
                      <span>Collect at {brandName}, {campus.label} campus.</span>
                    </div>
                  </label>
                  <label className={`delivery-option ${deliveryMethod === 'delivery' ? 'selected' : ''}`}>
                    <input type="radio" name="deliveryMethod" value="delivery" checked={deliveryMethod === 'delivery'} onChange={() => { setDeliveryMethod('delivery'); if (paymentMethod === 'pay_at_school') setPaymentMethod('yoco'); }} />
                    <div>
                      <strong><span style={{ display: 'inline-flex', verticalAlign: 'middle', marginRight: '8px' }}><IconTruck size={16} /></span>Delivery</strong>
                      <span>{subtotalCents >= 150000 ? 'Free delivery (orders over R1,500)' : 'Flat R120 delivery fee'}</span>
                    </div>
                  </label>
                </div>

                {deliveryMethod === 'delivery' && (
                  <div style={{ marginTop: '24px' }}>
                    <div className="field">
                      <label className="field-label" htmlFor="street">Street address <span className="req">*</span></label>
                      <input id="street" type="text" value={address.street} onChange={e => setAddr('street', e.target.value)} placeholder="Street address and house/unit number" autoComplete="street-address" required />
                    </div>
                    <div className="field-row">
                      <div className="field">
                        <label className="field-label" htmlFor="suburb">Suburb / Area</label>
                        <input id="suburb" type="text" value={address.suburb} onChange={e => setAddr('suburb', e.target.value)} placeholder="Suburb" />
                      </div>
                      <div className="field">
                        <label className="field-label" htmlFor="city">City / Town <span className="req">*</span></label>
                        <input id="city" type="text" value={address.city} onChange={e => setAddr('city', e.target.value)} placeholder="e.g. {campus.label}" required />
                      </div>
                    </div>
                    <div className="field-row">
                      <div className="field">
                        <label className="field-label" htmlFor="province">Province <span className="req">*</span></label>
                        <select id="province" value={address.province} onChange={e => setAddr('province', e.target.value)} required>
                          <option value="">Select province</option>
                          <option>Eastern Cape</option><option>Free State</option><option>Gauteng</option><option>KwaZulu-Natal</option>
                          <option>Limpopo</option><option>Mpumalanga</option><option>Northern Cape</option><option>North West</option><option>Western Cape</option>
                        </select>
                      </div>
                      <div className="field">
                        <label className="field-label" htmlFor="postalCode">Postal code <span className="req">*</span></label>
                        <input id="postalCode" type="text" value={address.postalCode} onChange={e => setAddr('postalCode', e.target.value)} placeholder="Postal code" autoComplete="postal-code" required />
                      </div>
                    </div>
                  </div>
                )}

                {deliveryMethod === 'collection' && (
                  <div style={{ marginTop: '20px' }}>
                    <div className="notice notice-info">
                      <strong>Collection point:</strong> {brandName}, {campus.label} campus ({campus.region}). Your order will be ready in <strong>3 business days</strong> (Monday–Friday). Weekends are not available for collection.
                    </div>
                    <div className="field" style={{ marginTop: '16px', maxWidth: '320px' }}>
                      <label className="field-label" htmlFor="collectionDate">Collection date <span className="req">*</span></label>
                      <input
                        id="collectionDate"
                        type="date"
                        value={collectionDate}
                        min={minCollectionDate}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v && isWeekend(v)) {
                            setCollectionDate('');
                            setError('Please select a weekday (Monday to Friday). Saturday and Sunday are not available for collection.');
                            return;
                          }
                          setError('');
                          setCollectionDate(v);
                        }}
                        required={deliveryMethod === 'collection'}
                      />
                      <p className="field-hint" style={{ marginTop: '8px' }}>Earliest collection date: {minCollectionLabel} (weekdays only).</p>
                    </div>
                  </div>
                )}

                <div className="field" style={{ marginTop: '20px', marginBottom: 0 }}>
                  <label className="field-label" htmlFor="notes">Order notes (optional)</label>
                  <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. learner name, grade, preferred collection time..." rows={3} />
                </div>
              </div>

              <div className="checkout-panel">
                <h2>Payment method</h2>
                <p className="checkout-panel-lead">Choose a secure online payment, or pay when you collect at school.</p>

                <div className="payment-options">
                  <label className={`payment-option ${paymentMethod === 'yoco' ? 'selected' : ''}`}>
                    <input type="radio" name="paymentMethod" value="yoco" checked={paymentMethod === 'yoco'} onChange={() => setPaymentMethod('yoco')} />
                    <div className="payment-option-body">
                      <div className="payment-option-top">
                        <span className="payment-option-title">Pay online with Yoco</span>
                        <span className="payment-option-badge">Recommended</span>
                      </div>
                      <p>Secure card/EFT payment powered by Yoco. You'll be redirected to complete payment.</p>
                      <div className="payment-option-icons">
                        <span className="pay-icon">VISA</span>
                        <span className="pay-icon">Mastercard</span>
                        <span className="pay-icon">Yoco</span>
                      </div>
                    </div>
                  </label>

                  <label className={`payment-option ${paymentMethod === 'pay_at_school' ? 'selected' : ''}`}>
                    <input type="radio" name="paymentMethod" value="pay_at_school" checked={paymentMethod === 'pay_at_school'} onChange={() => { setPaymentMethod('pay_at_school'); setDeliveryMethod('collection'); }} />
                    <div className="payment-option-body">
                      <div className="payment-option-top">
                        <span className="payment-option-title">Pay at school when you collect</span>
                      </div>
                      <p>Collect at the {campus.label} campus and pay with your <strong>bank card or cash</strong>. We'll prepare your order and confirm when it's ready.</p>
                    </div>
                  </label>

                  <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                    <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                    <div className="payment-option-body">
                      <div className="payment-option-top">
                        <span className="payment-option-title">Cash or card on delivery</span>
                      </div>
                      <p>Pay with cash or card when your order is delivered. Please have your payment ready.</p>
                    </div>
                  </label>
                </div>

                <div className="secure-note">
                  <IconShield />
                  <span>
                    {paymentMethod === 'yoco'
                      ? 'Your payment is processed securely by Yoco. Plainview never stores your card details.'
                      : paymentMethod === 'pay_at_school'
                      ? `Your order will be reserved for collection at the ${campus.label} campus. You can pay by bank card or cash when you collect.`
                      : 'Your order will be confirmed now and you pay with cash or card when you receive it.'}
                  </span>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting} style={{ minHeight: '56px', fontSize: '14px' }}>
                {submitting ? 'Placing your order...' : (paymentMethod === 'yoco' ? `Pay ${formatPrice(totalCents)} with Yoco` : `Place order — ${formatPrice(totalCents)}`)}
              </button>
              <p style={{ marginTop: '14px', fontSize: '12px', color: 'var(--ink-500)', lineHeight: '1.7', textAlign: 'center' }}>
                Your cart is saved automatically. You can come back and checkout later if you’re not ready.
              </p>
            </div>

            <div className="checkout-summary">
              <div className="checkout-panel" style={{ marginBottom: 0 }}>
                <h2>Order summary</h2>
                <div className="checkout-items">
                  {items.map(item => (
                    <div className="checkout-item" key={item.lineId}>
                      <div className="checkout-item-img"><img src={item.image} alt={item.name} onError={(e) => { e.currentTarget.style.display = 'none'; }} /></div>
                      <div className="checkout-item-body">
                        <p className="checkout-item-name">{item.name}</p>
                        <p className="checkout-item-meta">
                          Qty: {item.qty}
                          {item.size ? ` · Size: ${item.size}` : ''}
                          {item.variant ? ` · ${item.variant}` : ''}
                        </p>
                      </div>
                      <div className="checkout-item-price">{formatPrice(item.priceCents * item.qty)}</div>
                    </div>
                  ))}
                </div>

                <div className="summary-divider"></div>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotalCents)}</span>
                </div>
                <div className="summary-row">
                  <span>{deliveryMethod === 'collection' ? `Collection (${campus.label})` : 'Delivery'}</span>
                  <span>{shippingCents === 0 ? <span style={{ color: 'var(--success)' }}>Free</span> : formatPrice(shippingCents)}</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-row total">
                  <span>Total</span>
                  <span>{formatPrice(totalCents)}</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
