import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { get } from '../utils/api.js';
import { formatPrice } from '../utils/format.js';
import { productImagesForColor } from '../utils/productImages.js';
import { useCart } from '../context/CartContext.jsx';
import { useSchool } from '../context/SchoolContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { IconTruck, IconShield, IconStore, IconChevronDown, IconMinus, IconPlus } from '../components/Icons.jsx';
import '../styles/shop.css';

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem, saveForLater } = useCart();
  const { campusId, division, campus, brandName, divisionLabel } = useSchool();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [notice, setNotice] = useState('');
  const [sizeError, setSizeError] = useState('');
  const [openAcc, setOpenAcc] = useState({ details: true, delivery: false, care: false });

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ school: division, branch: campusId });
        const res = await get(`/api/products/${encodeURIComponent(slug)}?${params.toString()}`);
        if (!alive) return;
        setProduct(res.product);
        setRelated(res.related || []);
        setActiveImage(0);
        setSelectedSize('');
        setSelectedColor(res.product?.colors?.length === 1 ? res.product.colors[0] : '');
        setQty(1);
        setNotice('');
        setSizeError('');
      } catch (e) {
        if (!alive) return;
        setError(e.message || 'Product not found.');
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => { alive = false; };
  }, [slug, campusId, division]);

  const needsSize = useMemo(() => {
    if (!product?.sizes) return false;
    if (product.sizes.length === 1 && product.sizes[0] === 'One Size') return false;
    return product.sizes.length > 0;
  }, [product]);

  const needsColor = useMemo(() => (product?.colors?.length || 0) > 1, [product]);

  function buildItem() {
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceCents: product.priceCents,
      image: productImagesForColor(product, selectedColor).images[0] || product.image,
      size: needsSize ? selectedSize : (product.sizes?.[0] === 'One Size' ? 'One Size' : null),
      variant: selectedColor || null,
      qty,
    };
  }

  function validateSelection() {
    if (!product) return false;
    if (needsSize && !selectedSize) {
      setSizeError('Please select a size before continuing.');
      return false;
    }
    if (needsColor && !selectedColor) {
      setSizeError('Please select a colour.');
      return false;
    }
    setSizeError('');
    return true;
  }

  function handleAdd() {
    if (!validateSelection()) return;
    addItem(buildItem());
    setNotice(`${product.name} was added to your cart.`);
    window.setTimeout(() => setNotice(''), 3500);
  }

  function handleBuyNow() {
    if (!validateSelection()) return;
    addItem(buildItem());
    navigate('/checkout');
  }

  function handleSave() {
    if (!product) return;
    if (!validateSelection()) return;
    saveForLater(buildItem());
    setNotice(`${product.name} was saved for later. You can find it in your cart.`);
    window.setTimeout(() => setNotice(''), 3500);
  }

  function toggleAcc(key) { setOpenAcc(prev => ({ ...prev, [key]: !prev[key] })); }

  if (loading) return <div className="container" style={{ padding: '80px 0', color: 'var(--ink-500)' }}>Loading product...</div>;
  if (error || !product) {
    return (
      <div className="container" style={{ padding: '80px 0' }}>
        <div className="cart-empty">
          <h2>Product not available</h2>
          <p>This item may not be available for the selected campus or school.</p>
          <Link to="/shop" className="btn btn-primary">Back to shop</Link>
        </div>
      </div>
    );
  }

  const { images, matched: colorImageMatched } = productImagesForColor(product, selectedColor);
  const hasSale = product.compareAtCents && product.compareAtCents > product.priceCents;
  const sizeGuide = needsSize
    ? 'Choose the size that gives a comfortable fit. If you are unsure, WhatsApp us or visit the campus for help.'
    : null;

  return (
    <div className="product-detail">
      <div className="container">
        <div className="breadcrumb">
          <Link to="/">Home</Link><span className="sep">/</span>
          <Link to="/shop">Shop</Link><span className="sep">/</span>
          <Link to={`/shop/${product.category}`}>{product.subcategory || 'Category'}</Link><span className="sep">/</span>
          <span className="current">{product.name}</span>
        </div>

        <div className="product-layout">
          <div className="product-gallery">
            <div className="product-gallery-main">
              {product.isNew && <span className="product-badge badge-new">New</span>}
              {hasSale && <span className="product-badge badge-sale" style={{ left: product.isNew ? '72px' : '14px' }}>Sale</span>}
              <img src={images[activeImage] || images[0]} alt={`${product.name}${selectedColor && colorImageMatched ? ` in ${selectedColor}` : ''}`} onError={(e) => { e.currentTarget.src = '/images/hero/shop-uniform.jpg'; }} />
            </div>
            {needsColor && selectedColor && <p className="field-hint" aria-live="polite">{colorImageMatched ? `Illustrative preview: ${selectedColor}. Actual product may differ.` : `Colour preview for ${selectedColor} is not available; the standard image is shown.`}</p>}
            {images.length > 1 && (
              <div className="product-gallery-thumbs">
                {images.map((img, idx) => (
                  <button key={idx} className={`product-thumb ${idx === activeImage ? 'active' : ''}`} onClick={() => setActiveImage(idx)} aria-label={`View image ${idx + 1}`}>
                    <img src={img} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-info">
            <span className="product-category-label">{product.subcategory}</span>
            <h1 className="product-title">{product.name}</h1>
            <div className="product-price-row">
              <span className="product-price">{formatPrice(product.priceCents)}</span>
              {hasSale && <span className="product-compare">{formatPrice(product.compareAtCents)}</span>}
              {product.inStock && <span className="pill" style={{ marginLeft: 'auto' }}>In stock</span>}
            </div>
            <p className="product-desc">{product.description}</p>

            <p className="product-context-note">
              For <strong>{brandName}</strong> · <strong>{campus.label} Campus</strong>
            </p>

            {needsColor && (
              <div className="product-option-block">
                <div className="product-option-label">
                  <span>Colour</span>
                  <span>{selectedColor || 'Select a colour'}</span>
                </div>
                <div className="color-options" role="radiogroup" aria-label="Select colour">
                  {product.colors.map(c => (
                    <button key={c} type="button" role="radio" aria-checked={selectedColor === c} className={`color-pill ${selectedColor === c ? 'selected' : ''}`} onClick={() => { setSelectedColor(c); setActiveImage(0); setSizeError(''); }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {needsSize && (
              <div className="product-option-block">
                <div className="product-option-label">
                  <span>Size <span style={{ color: 'var(--clay-500)' }}>*</span></span>
                  <span>{selectedSize ? `Selected: ${selectedSize}` : 'Select a size'}</span>
                </div>
                <div className="size-options" role="radiogroup" aria-label="Select size">
                  {product.sizes.map(size => (
                    <button key={size} type="button" role="radio" aria-checked={selectedSize === size} className={`size-btn ${selectedSize === size ? 'selected' : ''}`} onClick={() => { setSelectedSize(size); setSizeError(''); }}>
                      {size}
                    </button>
                  ))}
                </div>
                {sizeGuide && <p className="field-hint" style={{ marginTop: '10px' }}>{sizeGuide}</p>}
              </div>
            )}

            {!needsSize && product.sizes?.[0] === 'One Size' && (
              <div className="product-option-block">
                <div className="product-option-label"><span>Size</span><span>One size</span></div>
              </div>
            )}

            {sizeError && <p className="field-error" role="alert" style={{ marginTop: '10px' }}>{sizeError}</p>}
            <div className="product-purchase-row">
              <div className="qty-control" aria-label="Quantity">
                <button type="button" className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={qty <= 1}><IconMinus /></button>
                <span className="qty-value" aria-live="polite">{qty}</span>
                <button type="button" className="qty-btn" onClick={() => setQty(q => Math.min(99, q + 1))} aria-label="Increase quantity"><IconPlus /></button>
              </div>
              <button type="button" className="btn btn-primary add-to-cart-btn" onClick={handleAdd}>
                Add to cart — {formatPrice(product.priceCents * qty)}
              </button>
            </div>
            <div className="product-secondary-actions">
              <button type="button" className="btn btn-outline btn-block" onClick={handleBuyNow}>Buy now</button>
              <button type="button" className="link-btn" onClick={handleSave}>Save for later</button>
            </div>

            {notice && <div className="notice notice-success" style={{ marginBottom: '20px' }}>{notice} <Link to="/cart" style={{ fontWeight: 700, marginLeft: '6px', textDecoration: 'underline' }}>View cart</Link></div>}

            <p className="product-stock-note"><span className="stock-dot" aria-hidden="true"></span> In stock — ready to order for {campus.label}.</p>

            <div className="product-perks">
              <div className="product-perk">
                <IconStore />
                <div><strong>Collect at {campus.label} campus</strong><span>Free collection. Ready in 3 business days (Mon–Fri). You can pay at school with your bank card or cash when you collect.</span></div>
              </div>
              <div className="product-perk">
                <IconShield />
                <div><strong>Secure online payment</strong><span>Pay safely with Yoco. Your card details are not stored by Plainview.</span></div>
              </div>
              <div className="product-perk">
                <IconTruck />
                <div><strong>Delivery available</strong><span>Delivery to your address. Free delivery on orders over R1,500.</span></div>
              </div>
            </div>

            <div className="product-accordion">
              <div className={`accordion-item ${openAcc.details ? 'open' : ''}`}>
                <button className="accordion-trigger" onClick={() => toggleAcc('details')} aria-expanded={openAcc.details}>
                  Product details <IconChevronDown />
                </button>
                {openAcc.details && (
                  <div className="accordion-content">
                    <ul>
                      {(product.features || []).map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                )}
              </div>
              <div className={`accordion-item ${openAcc.delivery ? 'open' : ''}`}>
                <button className="accordion-trigger" onClick={() => toggleAcc('delivery')} aria-expanded={openAcc.delivery}>
                  Delivery & collection <IconChevronDown />
                </button>
                {openAcc.delivery && (
                  <div className="accordion-content">
                    <p><strong>Campus collection ({campus.label}):</strong> Free. Choose campus collection at checkout and select a collection date (ready in 3 business days, Monday–Friday). We’ll notify you when it’s ready. You can pay at school with your bank card or cash when you collect.</p>
                    <p style={{ marginTop: '10px' }}><strong>Delivery:</strong> Available to your address. Orders over R1,500 qualify for free delivery. Orders under R1,500 have a flat R120 delivery fee.</p>
                  </div>
                )}
              </div>
              <div className={`accordion-item ${openAcc.care ? 'open' : ''}`}>
                <button className="accordion-trigger" onClick={() => toggleAcc('care')} aria-expanded={openAcc.care}>
                  Size & care <IconChevronDown />
                </button>
                {openAcc.care && (
                  <div className="accordion-content">
                    <p><strong>Size:</strong> If you're unsure, WhatsApp us for guidance or visit the {campus.label} campus. Choose a size with a little room to grow where needed.</p>
                    <p style={{ marginTop: '10px' }}><strong>Care:</strong> Wash similar colours together and follow the garment care label. Gentle wash helps uniforms last longer.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section style={{ marginTop: '72px' }}>
            <div className="shop-section-header">
              <div>
                <p className="section-label">You may also like</p>
                <h2 className="section-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)' }}>More {divisionLabel.toLowerCase()} items.</h2>
              </div>
              <Link to="/shop" className="link-arrow">View all</Link>
            </div>
            <div className="product-grid">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
