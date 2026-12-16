import React, { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { useSchool } from '../context/SchoolContext.jsx';
import { apiUnavailable, get } from '../utils/api.js';
import '../styles/layout.css';

function WhatsAppFloat() {
  const { contact, campus, division } = useSchool();
  const msg = encodeURIComponent(`Hi Plainview College, I'd like to enquire about ${division === 'highschool' ? 'High School' : 'College'} at the ${campus.label} campus.`);
  return (
    <a
      href={`${contact.whatsappLink}?text=${msg}`}
      className="wa-float"
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat on WhatsApp"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.66.15-.2.3-.76.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.91-2.2-.24-.58-.48-.5-.66-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.02 2a9.9 9.9 0 0 0-8.48 15.06L2.4 21.6l4.67-1.12A9.9 9.9 0 1 0 12.02 2zm0 18.03a8.1 8.1 0 0 1-4.13-1.13l-.3-.17-2.77.67.73-2.7-.2-.31a8.12 8.12 0 1 1 6.67 3.64z"/>
      </svg>
      <span className="wa-float-label">Need help?</span>
    </a>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const isCheckout = pathname.startsWith('/checkout');
  const isPages = import.meta.env.VITE_GITHUB_PAGES === 'true';
  const [apiStatus, setApiStatus] = useState(isPages ? 'checking' : 'same-origin');
  useEffect(() => {
    if (!isPages) return;
    if (apiUnavailable) { setApiStatus('unavailable'); return; }
    let active = true;
    get('/api/health').then(data => { if (active) setApiStatus(data?.ok ? 'connected' : 'unavailable'); }).catch(() => { if (active) setApiStatus('unavailable'); });
    return () => { active = false; };
  }, [isPages]);
  return (
    <div className="app-shell">
      {isPages && apiStatus !== 'connected' && <div role="status" style={{ background: '#fff3cd', color: '#43310a', padding: '12px 20px', textAlign: 'center', fontSize: '14px' }}>
        {apiStatus === 'checking' ? 'Checking connection to services…' : 'Website preview only: applications, orders and payments cannot be submitted because the server is not connected. Catalogue browsing and preliminary document checks work locally.'}
      </div>}
      <Header />
      <main className="main-content" id="main">
        <Suspense fallback={<div className="container route-loading" role="status">Loading page…</div>}><Outlet /></Suspense>
      </main>
      <Footer />
      {!isCheckout && <WhatsAppFloat />}
    </div>
  );
}
