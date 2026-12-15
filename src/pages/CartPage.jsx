import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { IconMinus, IconPlus, IconArrowRight, IconCart, IconShield, IconTruck } from '../components/Icons.jsx';
import { useSchool } from '../context/SchoolContext.jsx';
import '../styles/shop.css';

export default function CartPage() {
  const { items, saved, subtotalCents, updateQty, removeItem, count, saveForLater, removeSaved, moveSavedToCart } = useCart();
  const { campus } = useSchool();
  const freeShipping = subtotalCents >= 150000;
  const shippingEstimate = subtotalCents === 0 ? 0 : (freeShipping ? 0 : 12000);
  const total = subtotalCents + shippingEstimate;

  return (
    <div className="cart-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link><span className="sep">/</span>
            <Link to="/shop">Shop</Link><span className="sep">/</span>
            <span className="current">Cart</span>
          </div>
          <p className="section-label">Your cart</p>
          <h1>Shopping Cart</h1>
          <p>Review your items. Your cart is saved automatically so you can come back later.</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          {items.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon"><IconCart size={30} /></div>
              <h2>Your cart is empty</h2>
              <p>Browse the shop and add uniforms or stationery. Your saved items will stay here.</p>
              <Link to="/shop" className="btn btn-primary">Start shopping</Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div>
                <div className="cart-items">
                  {items.map(item => (
                    <div className="cart-item" key={item.lineId}>
                      <Link to={`/product/${item.slug}`} className="cart-item-img">
                        <img src={item.image} alt={item.name} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      </Link>
                      <div className="cart-item-main">
                        <h3 className="cart-item-name"><Link to={`/product/${item.slug}`}>{item.name}</Link></h3>
                        <div className="cart-item-meta">
                          {item.size && <span>Size: <strong>{item.size}</strong></span>}
                          {item.variant && <span>Colour: <strong>{item.variant}</strong></span>}
                        </div>
                        <p className="cart-item-price">{formatPrice(item.priceCents)} each</p>
                        <div className="cart-item-controls">
                          <div className="qty-control" aria-label={`Quantity for ${item.name}`}>
                            <button type="button" className="qty-btn" onClick={() => updateQty(item.lineId, item.qty - 1)} aria-label="Decrease quantity" disabled={item.qty <= 1}><IconMinus /></button>
                            <span className="qty-value">{item.qty}</span>
                            <button type="button" className="qty-btn" onClick={() => updateQty(item.lineId, item.qty + 1)} aria-label="Increase quantity"><IconPlus /></button>
                          </div>
                          <button type="button" className="cart-remove" onClick={() => saveForLater(item)}>Save for later</button>
                          <button type="button" className="cart-remove" onClick={() => removeItem(item.lineId)}>Remove</button>
                        </div>
                      </div>
                      <div className="cart-item-total">{formatPrice(item.priceCents * item.qty)}</div>
                    </div>
                  ))}
                </div>

                {saved.length > 0 && (
                  <div style={{ marginTop: '28px' }}>
                    <h2 style={{ fontSize: '1.4rem', marginBottom: '14px', fontFamily: 'var(--serif)' }}>Saved for later</h2>
                    <div className="cart-items">
                      {saved.map(item => (
                        <div className="cart-item" key={item.lineId}>
                          <Link to={`/product/${item.slug}`} className="cart-item-img">
                            <img src={item.image} alt={item.name} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                          </Link>
                          <div className="cart-item-main">
                            <h3 className="cart-item-name"><Link to={`/product/${item.slug}`}>{item.name}</Link></h3>
                            <div className="cart-item-meta">
                              {item.size && <span>Size: <strong>{item.size}</strong></span>}
                              {item.variant && <span>Colour: <strong>{item.variant}</strong></span>}
                            </div>
                            <p className="cart-item-price">{formatPrice(item.priceCents)}</p>
                            <div className="cart-item-controls">
                              <button type="button" className="btn btn-outline" style={{ padding: '10px 14px', minHeight: 'auto' }} onClick={() => moveSavedToCart(item)}>Move to cart</button>
                              <button type="button" className="cart-remove" onClick={() => removeSaved(item.lineId)}>Remove</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="cart-summary">
                <h2>Order Summary</h2>
                <div className="summary-row">
                  <span>Items ({count})</span>
                  <span>{formatPrice(subtotalCents)}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery (estimate)</span>
                  <span>{subtotalCents === 0 ? '—' : (freeShipping ? <span style={{ color: 'var(--success)' }}>Free</span> : formatPrice(12000))}</span>
                </div>
                {!freeShipping && subtotalCents > 0 && (
                  <p className="summary-note" style={{ margin: '6px 0 0' }}>Add {formatPrice(150000 - subtotalCents)} more for free delivery.</p>
                )}
                {freeShipping && (
                  <p className="summary-note" style={{ margin: '6px 0 0', color: 'var(--success)' }}>You qualify for free delivery.</p>
                )}
                <div className="summary-divider"></div>
                <div className="summary-row total">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <p className="summary-note">Campus collection is free at {campus.label}. You can also pay at school when you collect.</p>
                <Link to="/checkout" className="btn btn-primary btn-block">Checkout <IconArrowRight size={16} /></Link>
                <Link to="/shop" className="btn btn-ghost btn-block">Continue shopping</Link>
                <div className="summary-trust">
                  <div className="summary-trust-item"><IconShield size={16} /> <span>Secure online payment with Yoco.</span></div>
                  <div className="summary-trust-item"><IconTruck size={16} /> <span>Delivery or free {campus.label} campus collection.</span></div>
                </div>
              </div>
            </div>
          )}

          {items.length === 0 && saved.length > 0 && (
            <div style={{ marginTop: '28px' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '14px', fontFamily: 'var(--serif)' }}>Saved for later</h2>
              <div className="cart-items" style={{ maxWidth: '900px' }}>
                {saved.map(item => (
                  <div className="cart-item" key={item.lineId}>
                    <Link to={`/product/${item.slug}`} className="cart-item-img">
                      <img src={item.image} alt={item.name} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    </Link>
                    <div className="cart-item-main">
                      <h3 className="cart-item-name"><Link to={`/product/${item.slug}`}>{item.name}</Link></h3>
                      <div className="cart-item-meta">
                        {item.size && <span>Size: <strong>{item.size}</strong></span>}
                        {item.variant && <span>Colour: <strong>{item.variant}</strong></span>}
                      </div>
                      <p className="cart-item-price">{formatPrice(item.priceCents)}</p>
                      <div className="cart-item-controls">
                        <button type="button" className="btn btn-outline" style={{ padding: '10px 14px', minHeight: 'auto' }} onClick={() => moveSavedToCart(item)}>Move to cart</button>
                        <button type="button" className="cart-remove" onClick={() => removeSaved(item.lineId)}>Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
