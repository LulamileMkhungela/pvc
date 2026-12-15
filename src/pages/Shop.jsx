import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { get } from '../utils/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { IconSearch, IconShield, IconStore, IconTruck } from '../components/Icons.jsx';
import { useSchool, campusList } from '../context/SchoolContext.jsx';
import '../styles/shop.css';

const FILTERS = [
  { id: 'all', label: 'All items' },
  { id: 'uniform', label: 'Uniform & school wear' },
  { id: 'stationery', label: 'Stationery' },
  { id: 'accessories', label: 'Bags & essentials' },
];

function matchesFilter(product, filter) {
  if (filter === 'all') return true;
  if (filter === 'stationery') return product.category === 'stationery';
  if (filter === 'accessories') return product.category === 'bags-accessories';
  if (filter === 'uniform') return ['school-uniforms', 'sports-essentials', 'matric-pride', 'college-essentials'].includes(product.category);
  return true;
}

export default function Shop() {
  const { campusId, campus, division, isHighSchool, divisionLabel, brandName, contact, setCampus, setDivision } = useSchool();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(searchParams.get('q') || '');
  const filter = searchParams.get('type') || 'all';
  const sort = searchParams.get('sort') || 'price-asc';

  useEffect(() => { setQ(searchParams.get('q') || ''); }, [searchParams]);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams({ school: division, branch: campusId, sort, limit: '200' });
        const qParam = searchParams.get('q');
        if (qParam) params.set('q', qParam);
        const res = await get(`/api/products?${params.toString()}`);
        if (!alive) return;
        setProducts(res.products || []);
      } catch (e) {
        console.error(e);
        if (alive) setProducts([]);
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => { alive = false; };
  }, [campusId, division, sort, searchParams]);

  const visible = useMemo(() => products.filter(p => matchesFilter(p, filter)), [products, filter]);

  function setFilter(next) {
    const p = new URLSearchParams(searchParams);
    if (next === 'all') p.delete('type'); else p.set('type', next);
    setSearchParams(p);
  }
  function onSearchSubmit(e) {
    e.preventDefault();
    const p = new URLSearchParams(searchParams);
    if (q.trim()) p.set('q', q.trim()); else p.delete('q');
    setSearchParams(p);
  }

  const heroImage = isHighSchool ? '/images/hero/shop-uniform.jpg' : '/images/hero/college-workshop.jpg';

  return (
    <div className="shop-page">
      <section className="shop-hero">
        <div className="shop-hero-media">
          <img src={heroImage} alt={`${brandName} shop`} />
          <div className="shop-hero-overlay" />
        </div>
        <div className="container shop-hero-content">
          <p className="section-label light">The Plainview Shop</p>
          <h1>{isHighSchool ? 'School uniform & essentials.' : 'College essentials & stationery.'}</h1>
          <p className="shop-hero-lead">
            Shop official {brandName} items for the {campus.label} campus. Pay securely online with Yoco, or pay at school when you collect.
          </p>
          <div className="shop-hero-trust">
            <span><IconShield size={16} /> Secure Yoco payment</span>
            <span><IconStore size={16} /> Collect at {campus.label} campus</span>
            <span><IconTruck size={16} /> Delivery available</span>
          </div>
        </div>
      </section>

      <div className="shop-context-bar">
        <div className="container shop-context-bar-inner">
          <div className="shop-context-left">
            <span className="shop-context-title">Shopping for</span>
            <div className="shop-context-controls">
              <label className="shop-context-field">
                <span>Campus</span>
                <select value={campusId} onChange={(e) => setCampus(e.target.value)}>
                  {campusList.map(c => <option key={c.id} value={c.id}>{c.label} Campus</option>)}
                </select>
              </label>
              <label className="shop-context-field">
                <span>School</span>
                <select value={division} onChange={(e) => setDivision(e.target.value)}>
                  <option value="college">College</option>
                  <option value="highschool" disabled={!campus.hasHighSchool}>High School</option>
                </select>
              </label>
            </div>
          </div>
          <div className="shop-context-note">
            Showing <strong>{brandName}</strong> items for <strong>{campus.label}</strong>.
          </div>
        </div>
      </div>

      <section className="shop-section">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">Shop</p>
              <h2 className="section-heading">Find what you need.</h2>
            </div>
          </div>

          <div className="shop-filters-row">
            <div className="filter-pills" aria-label="Filter products">
              {FILTERS.map(f => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-pill ${filter === f.id ? 'active' : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <form className="shop-search" onSubmit={onSearchSubmit}>
              <span className="search-icon"><IconSearch size={18} /></span>
              <input
                type="search"
                placeholder="Search products..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search products"
              />
            </form>
          </div>

          {loading ? (
            <div style={{ padding: '40px 0', color: 'var(--ink-500)' }}>Loading products...</div>
          ) : visible.length === 0 ? (
            <div className="cart-empty">
              <h2>No items found</h2>
              <p>Try a different filter, or switch campus/school.</p>
              <button className="btn btn-primary" type="button" onClick={() => { setFilter('all'); setSearchParams(new URLSearchParams()); }}>Clear filters</button>
            </div>
          ) : (
            <div className="product-grid">
              {visible.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      <section className="shop-help-banner">
        <div className="container shop-help-banner-inner">
          <div>
            <p className="section-label light">Need help?</p>
            <h2>Not sure what to buy?</h2>
            <p>We can help you choose the right size and items for the {campus.label} campus. WhatsApp us or visit the campus.</p>
          </div>
          <div className="shop-help-actions">
            <a href={contact.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-gold">WhatsApp Us</a>
            <Link to="/contact" className="btn btn-outline-white">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
