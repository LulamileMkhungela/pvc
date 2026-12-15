import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { get } from '../utils/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { IconSearch } from '../components/Icons.jsx';
import { useSchool, campusList } from '../context/SchoolContext.jsx';
import '../styles/shop.css';

export default function CategoryPage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { campusId, campus, division, brandName, divisionLabel, setCampus, setDivision } = useSchool();
  const [category, setCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(searchParams.get('q') || '');
  const sort = searchParams.get('sort') || 'featured';

  useEffect(() => { setQ(searchParams.get('q') || ''); }, [searchParams]);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      try {
        const ctx = new URLSearchParams({ school: division, branch: campusId });
        const catRes = await get(`/api/categories?${ctx.toString()}`);
        if (!alive) return;
        const cats = catRes.categories || [];
        setCategories(cats);
        setCategory(cats.find(c => c.slug === categorySlug) || null);

        const params = new URLSearchParams({ category: categorySlug, school: division, branch: campusId, sort });
        const qParam = searchParams.get('q');
        if (qParam) params.set('q', qParam);
        const prodRes = await get(`/api/products?${params.toString()}`);
        if (!alive) return;
        setProducts(prodRes.products || []);
      } catch (e) {
        console.error(e);
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => { alive = false; };
  }, [categorySlug, sort, searchParams, campusId, division]);

  function onSearchSubmit(e) {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (q.trim()) next.set('q', q.trim()); else next.delete('q');
    setSearchParams(next);
  }
  function onSortChange(e) {
    const next = new URLSearchParams(searchParams);
    next.set('sort', e.target.value);
    setSearchParams(next);
  }

  const title = category ? category.name : 'Shop';
  const description = category ? category.description : `Browse official ${brandName} items.`;

  return (
    <div className="category-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link><span className="sep">/</span>
            <Link to="/shop">Shop</Link><span className="sep">/</span>
            <span className="current">{title}</span>
          </div>
          <p className="section-label">{brandName} Shop</p>
          <h1>{title}</h1>
          <p>{description}</p>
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
          <div className="shop-context-note">Showing <strong>{divisionLabel}</strong> items for <strong>{campus.label}</strong>.</div>
        </div>
      </div>

      <section className="shop-section">
        <div className="container">
          <div className="filter-pills">
            <Link to="/shop" className="filter-pill">All items</Link>
            {categories.map(c => (
              <Link key={c.slug} to={`/shop/${c.slug}`} className={`filter-pill ${c.slug === categorySlug ? 'active' : ''}`}>
                {c.name}
              </Link>
            ))}
          </div>

          <div className="shop-toolbar">
            <div className="shop-toolbar-left">
              <p className="shop-count">{loading ? 'Loading...' : `${products.length} item${products.length === 1 ? '' : 's'}`}</p>
            </div>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
              <form className="shop-search" onSubmit={onSearchSubmit}>
                <span className="search-icon"><IconSearch size={18} /></span>
                <input type="search" placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
              </form>
              <div className="shop-sort">
                <select value={sort} onChange={onSortChange} aria-label="Sort products">
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name: A–Z</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '40px 0', color: 'var(--ink-500)' }}>Loading products...</div>
          ) : products.length === 0 ? (
            <div className="cart-empty">
              <h2>No items found</h2>
              <p>There are no items in this category for {divisionLabel} at {campus.label}. Try another category or switch your selection.</p>
              <Link to="/shop" className="btn btn-primary">Back to shop</Link>
            </div>
          ) : (
            <div className="product-grid">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
