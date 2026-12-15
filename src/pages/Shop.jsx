import React, { useEffect, useMemo, useRef, useState } from 'react';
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

const SECTION_IDS = ['uniform', 'stationery', 'accessories'];

export default function Shop() {
  const { campusId, campus, division, isHighSchool, divisionLabel, brandName, contact, setCampus, setDivision } = useSchool();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [activeFilter, setActiveFilter] = useState('all');
  const sort = searchParams.get('sort') || 'price-asc';

  const sectionRefs = useRef({});
  const stickyRef = useRef(null);
  const sentinelRef = useRef(null);
  const isClickScrolling = useRef(false);
  const [stickyTop, setStickyTop] = useState(86);
  const [isStuck, setIsStuck] = useState(false);
  const [barHeight, setBarHeight] = useState(0);

  useEffect(() => {
    function update() {
      const h = document.querySelector('.site-header')?.getBoundingClientRect().height || 84;
      setStickyTop(Math.round(h));
    }
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const onScroll = () => {
      const headerH = document.querySelector('.site-header')?.getBoundingClientRect().height || 84;
      const sentinelTop = sentinel.getBoundingClientRect().top;
      const page = document.querySelector('.shop-page');
      const pageBottom = page ? page.getBoundingClientRect().bottom : 99999;
      const barH = stickyRef.current?.offsetHeight || 64;
      const shouldStick = sentinelTop <= headerH && pageBottom > headerH + barH + 40;
      setIsStuck(shouldStick);
      if (stickyRef.current) setBarHeight(stickyRef.current.offsetHeight);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [loading]);

  useEffect(() => { setQ(searchParams.get('q') || ''); }, [searchParams]);

  // If landing with ?type=..., scroll to that section once products load
  useEffect(() => {
    if (loading) return;
    const t = searchParams.get('type');
    if (t && SECTION_IDS.includes(t)) {
      setTimeout(() => {
        const el = sectionRefs.current[t];
        if (el) {
          const headerH = document.querySelector('.site-header')?.getBoundingClientRect().height || 84;
          const barH = stickyRef.current?.offsetHeight || 64;
          const y = el.getBoundingClientRect().top + window.scrollY - (headerH + barH + 20);
          window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
          setActiveFilter(t);
        }
      }, 100);
    }
  }, [loading, searchParams]);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams({ school: division, branch: campusId, sort, limit: '200' });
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
  }, [campusId, division, sort]);

  // Keep URL in sync (shareable) without triggering a refetch.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const p = new URLSearchParams(searchParams);
      if (q.trim()) p.set('q', q.trim()); else p.delete('q');
      if (p.toString() !== searchParams.toString()) setSearchParams(p, { replace: true });
    }, 250);
    return () => window.clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  // All products matching the search (not the category pill) — we group them into sections
  const searched = useMemo(() => {
    const qParam = (q || '').trim().toLowerCase();
    if (!qParam) return products;
    return products.filter(p =>
      (p.name || '').toLowerCase().includes(qParam) ||
      (p.categoryLabel || '').toLowerCase().includes(qParam) ||
      (p.subcategory || '').toLowerCase().includes(qParam) ||
      (p.description || '').toLowerCase().includes(qParam)
    );
  }, [products, q]);

  const grouped = useMemo(() => {
    return SECTION_IDS.map(id => ({
      id,
      label: FILTERS.find(f => f.id === id)?.label || id,
      items: searched.filter(p => matchesFilter(p, id)),
    })).filter(g => g.items.length > 0);
  }, [searched]);

  // Update active pill based on scroll position
  useEffect(() => {
    if (loading) return;
    function onScroll() {
      if (isClickScrolling.current) return;
      const headerH = document.querySelector('.site-header')?.getBoundingClientRect().height || 84;
      const barH = stickyRef.current?.offsetHeight || 64;
      const offset = headerH + barH + 24;
      let current = 'all';
      for (const id of SECTION_IDS) {
        const el = sectionRefs.current[id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > offset) {
          current = id;
        }
      }
      const first = SECTION_IDS.map(id => sectionRefs.current[id]).find(Boolean);
      if (first && first.getBoundingClientRect().top > offset + 40) {
        current = 'all';
      }
      setActiveFilter(current);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [loading, grouped]);

  function scrollToSection(id) {
    setActiveFilter(id);
    const headerH = document.querySelector('.site-header')?.getBoundingClientRect().height || 84;
    const barH = stickyRef.current?.offsetHeight || 64;
    const offset = headerH + barH + 20;
    if (id === 'all') {
      isClickScrolling.current = true;
      const sentinel = sentinelRef.current;
      const target = sentinel || stickyRef.current;
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
      window.setTimeout(() => { isClickScrolling.current = false; }, 400);
      return;
    }
    const el = sectionRefs.current[id];
    if (!el) return;
    isClickScrolling.current = true;
    const y = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    window.setTimeout(() => { isClickScrolling.current = false; }, 500);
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

      <div ref={sentinelRef} style={{ height: 1, marginTop: -1 }} aria-hidden="true" />
      {isStuck && <div style={{ height: barHeight }} aria-hidden="true" />}
      <div
        className={`shop-sticky-filters ${isStuck ? 'is-stuck is-fixed' : ''}`}
        ref={stickyRef}
        style={isStuck
          ? { position: 'fixed', top: stickyTop, left: 0, right: 0, zIndex: 95 }
          : { top: stickyTop }}
      >
        <div className="container">
          <div className="shop-filters-row">
            <div className="filter-pills" aria-label="Filter products">
              {FILTERS.map(f => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-pill ${activeFilter === f.id ? 'active' : ''}`}
                  onClick={() => scrollToSection(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <form className="shop-search shop-search-inline" onSubmit={onSearchSubmit}>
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

          {loading ? (
            <div style={{ padding: '40px 0', color: 'var(--ink-500)' }}>Loading products...</div>
          ) : grouped.length === 0 ? (
            <div className="cart-empty">
              <h2>No items found</h2>
              <p>Try a different filter, or switch campus/school.</p>
              <button className="btn btn-primary" type="button" onClick={() => { setQ(''); setSearchParams(new URLSearchParams()); setActiveFilter('all'); }}>Clear filters</button>
            </div>
          ) : (
            <div className="shop-category-sections">
              {grouped.map(group => (
                <div
                  key={group.id}
                  id={`shop-section-${group.id}`}
                  className="shop-category-section"
                  ref={(el) => { sectionRefs.current[group.id] = el; }}
                >
                  <div className="shop-category-section-header">
                    <h3>{group.label}</h3>
                  </div>
                  <div className="product-grid">
                    {group.items.map(p => <ProductCard key={p.id} product={p} />)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="shop-help-banner">
        <div className="container shop-help-banner-inner">
          <div>
            <p className="section-label light">Need help?</p>
            <h2>Didn't get what you're looking for?</h2>
            <p>Send us a message on WhatsApp and tell us what you need for {brandName} ({campus.label} campus) — we’ll help you.</p>
          </div>
          <div className="shop-help-actions">
            <a
              href={`${contact.whatsappLink}?text=${encodeURIComponent(`Hi, I'm looking for an item on the ${brandName} ${campus.label} shop. I need: `)}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold"
            >
              Message us on WhatsApp
            </a>
            <Link to="/contact" className="btn btn-outline-white">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
