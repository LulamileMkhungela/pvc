import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';
import { useCart } from '../context/CartContext.jsx';

function HeartIcon({ filled = false }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { saved, saveForLater, removeSaved } = useCart();
  const hasSale = product.compareAtCents && product.compareAtCents > product.priceCents;

  const needsSize = !!(product?.sizes && !(product.sizes.length === 1 && product.sizes[0] === 'One Size') && product.sizes.length > 0);
  const needsColor = (product?.colors?.length || 0) > 1;
  const needsSelection = needsSize || needsColor;

  const defaultSize = needsSize ? null : (product.sizes?.[0] === 'One Size' ? 'One Size' : (product.sizes?.length === 1 ? product.sizes[0] : null));
  const defaultVariant = needsColor ? null : (product.colors?.[0] || null);
  const lineId = [product.id, defaultSize || '-', defaultVariant || '-'].join('__');
  const isSaved = !needsSelection && saved.some(s => s.lineId === lineId);

  function handleSave(e) {
    e.preventDefault();
    e.stopPropagation();
    if (needsSelection) {
      navigate(`/product/${product.slug}`);
      return;
    }
    if (!isSaved) {
      saveForLater({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceCents: product.priceCents,
        image: product.image,
        size: defaultSize,
        variant: defaultVariant,
        qty: 1,
      });
    }
    navigate('/cart');
  }

  return (
    <article className="product-card">
      <div className="product-card-media-wrap">
        <Link to={`/product/${product.slug}`} className="product-card-media">
          {product.isNew && <span className="product-badge badge-new">New</span>}
          {hasSale && <span className="product-badge badge-sale">Sale</span>}
          {product.featured && !product.isNew && !hasSale && <span className="product-badge badge-featured">Popular</span>}
          <img src={product.image} alt={product.name} loading="lazy" onError={(e) => { e.currentTarget.style.background = '#f0f0ee'; e.currentTarget.style.objectFit = 'contain'; e.currentTarget.style.padding = '24px'; }} />
        </Link>
        <button
          type="button"
          className={`product-card-save ${isSaved ? 'saved' : ''}`}
          onClick={handleSave}
          aria-label={needsSelection ? `Choose options to save ${product.name}` : (isSaved ? `Remove ${product.name} from saved` : `Save ${product.name} for later`)}
          title={needsSelection ? 'Choose options to save' : (isSaved ? 'Saved for later' : 'Save for later')}
        >
          <HeartIcon filled={isSaved} />
        </button>
      </div>
      <div className="product-card-body">
        <p className="product-card-category">{product.subcategory || product.categoryLabel || 'Plainview Shop'}</p>
        <h3 className="product-card-name">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="product-card-price-row">
          <span className="product-card-price">{formatPrice(product.priceCents)}</span>
          {hasSale && <span className="product-card-compare">{formatPrice(product.compareAtCents)}</span>}
        </div>
        <div className="product-card-meta">
          {product.sizes && product.sizes.length > 1 && product.sizes[0] !== 'One Size' ? (
            <span className="product-card-sizes">{product.sizes.length} sizes available</span>
          ) : (
            <span className="product-card-sizes">One size</span>
          )}
        </div>
        <Link to={`/product/${product.slug}`} className="product-card-btn">
          {product.sizes && product.sizes.length > 1 && product.sizes[0] !== 'One Size' ? 'Select options' : 'View product'}
        </Link>
      </div>
    </article>
  );
}
