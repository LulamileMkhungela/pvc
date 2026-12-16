import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useSchool, campusList } from '../context/SchoolContext.jsx';

const navItems = [
  { to: '/about', label: 'About' },
  { to: '/programmes', label: 'Programmes' },
  { to: '/school/rewrite', label: 'Matric Rewrite', schoolOnly: true },
  { to: '/shop', label: 'Shop', shop: true },
  { to: '/gallery', label: 'Gallery' },
  { to: '/news', label: 'News' },
  { to: '/contact', label: 'Contact' },
];

function PhoneIcon() {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12.81 19.79 19.79 0 0 1 1.08 4.16 2 2 0 0 1 3.06 2h3a2 2 0 0 1 2 1.72c.13 1 .37 1.98.72 2.92a2 2 0 0 1-.45 2.11L7.09 10a16 16 0 0 0 6.91 6.91l1.27-1.27a2 2 0 0 1 2.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0 1 22 17.92z"/></svg>);
}
function CartIcon() {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>);
}
function MenuIcon() {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>);
}
function CloseIcon() {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>);
}
function PinIcon() {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14" aria-hidden="true"><path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>);
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const location = useLocation();
  const { campusId, campus, division, divisionLabel, brandName, logo, contact, setCampus, setDivision } = useSchool();

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.body.classList.toggle('nav-open', open);
    return () => document.body.classList.remove('nav-open');
  }, [open]);

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <div className="topbar-left">
            <span className="topbar-context">
              <PinIcon />
              <span className="topbar-context-label">Campus</span>
              <select
                className="topbar-select"
                value={campusId}
                onChange={(e) => setCampus(e.target.value)}
                aria-label="Select campus"
              >
                {campusList.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </span>
            <span className="sep hide-mobile" aria-hidden="true">|</span>
            <span className="topbar-context">
              <span className="topbar-context-label">School</span>
              <select
                className="topbar-select"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                aria-label="Select school"
              >
                <option value="college">College</option>
                <option value="highschool" disabled={!campus.hasHighSchool}>High School</option>
              </select>
            </span>

          </div>
          <div className="topbar-right">
            <a href={`tel:${contact.phoneTel}`}><PhoneIcon /> <span>{contact.phone}</span></a>
            <span className="sep hide-small" aria-hidden="true">|</span>
            <a href={contact.whatsappLink} target="_blank" rel="noreferrer" className="hide-small">
              <span>WhatsApp {contact.whatsapp}</span>
            </a>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand" aria-label={`${brandName} home`}>
            <img src={logo} alt={brandName} className="brand-logo-img" />
            <span className="brand-campus-tag">{campus.label} · {divisionLabel}</span>
          </Link>

          <nav className="main-nav" aria-label="Primary navigation">
            {navItems.filter(item => !item.schoolOnly || division === 'highschool').map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <Link to="/cart" className="cart-trigger" aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}>
              <CartIcon />
              {count > 0 && <span className="cart-badge">{count > 99 ? '99+' : count}</span>}
            </Link>
            <Link to="/apply" className="btn btn-primary header-apply">Apply Now</Link>
            <button
              className="mobile-toggle"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen(v => !v)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <div id="mobile-nav" className={`mobile-nav ${open ? 'open' : ''}`}>
          <div className="mobile-context-bar">
            <label>
              <span>Campus</span>
              <select value={campusId} onChange={(e) => setCampus(e.target.value)}>
                {campusList.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
            <label>
              <span>School</span>
              <select value={division} onChange={(e) => setDivision(e.target.value)}>
                <option value="college">College</option>
                <option value="highschool" disabled={!campus.hasHighSchool}>High School</option>
              </select>
            </label>
          </div>
          {navItems.filter(item => !item.schoolOnly || division === 'highschool').map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => isActive ? 'active' : ''}>
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/study-online">Study Online</NavLink>
          <NavLink to="/finance">Finance</NavLink>
          <div className="mobile-nav-actions">
            <Link to="/apply" className="btn btn-primary">Apply Now</Link>
            <Link to="/cart" className="btn btn-outline">View Cart ({count})</Link>
          </div>
          <div className="mobile-nav-meta">
            <div><span className="topbar-label">{campus.label} {divisionLabel}:</span> <a href={`tel:${contact.phoneTel}`}>{contact.phone}</a></div>
            <div><span className="topbar-label">WhatsApp:</span> <a href={contact.whatsappLink} target="_blank" rel="noreferrer">{contact.whatsapp}</a></div>
            {contact.email ? <div><span className="topbar-label">Email:</span> <a href={`mailto:${contact.email}`}>{contact.email}</a></div> : null}
          </div>
        </div>
      </header>
    </>
  );
}
