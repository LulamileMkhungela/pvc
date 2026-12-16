import React from 'react';
import { Link } from 'react-router-dom';
import { IconArrowRight } from '../components/Icons.jsx';
import { useSchool } from '../context/SchoolContext.jsx';
import '../styles/pages.css';

export default function Apply() {
  const { campus, isHighSchool, divisionLabel, brandName, contact } = useSchool();
  return (
    <div className="apply-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">Apply</span></div>
          <p className="section-label">Applications · {campus.label} {divisionLabel}</p>
          <h1>Apply to {brandName} — {campus.label} campus.</h1>
          <p>Choose the application that fits you. The form is quick, and you can upload your supporting documents online.</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="cards-2" style={{ maxWidth: '1080px', margin: '0 auto' }}>
            <div className="feature-card" style={{ padding: '40px 36px' }}>
              <p className="pill" style={{ marginBottom: '18px', display: 'inline-flex' }}>2027 Applications</p>
              <h2 style={{ fontFamily: 'var(--serif)', fontSize: '26px', lineHeight: 1.2, marginBottom: '14px', color: 'var(--ink)' }}>High School Applications</h2>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--ink-700)', marginBottom: '24px' }}>
                Apply for Grades 8–12 at Plainview High School. CAPS-aligned curriculum, caring educators and a safe, supportive environment.
              </p>
              <ul className="check-list" style={{ marginBottom: '28px' }}>
                <li><span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg></span> Grades 8–12 (CAPS)</li>
                <li><span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg></span> 2027 academic year</li>
                <li><span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg></span> R100 application fee</li>
              </ul>
              {campus.hasHighSchool ? (
                <Link to="/apply/high-school" className="btn btn-primary">Apply for High School <IconArrowRight size={16} /></Link>
              ) : (
                <p className="form-hint">High School applications are not available at the {campus.label} campus.</p>
              )}
            </div>

            <div className="feature-card" style={{ padding: '40px 36px' }}>
              <p className="pill pill-gold" style={{ marginBottom: '18px', display: 'inline-flex' }}>2027 Applications</p>
              <h2 style={{ fontFamily: 'var(--serif)', fontSize: '26px', lineHeight: 1.2, marginBottom: '14px', color: 'var(--ink)' }}>College Applications</h2>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--ink-700)', marginBottom: '24px' }}>
                Apply for Business (18 months) or Engineering (9 months) programmes at the {campus.label} campus, or study online.
              </p>
              <ul className="check-list" style={{ marginBottom: '28px' }}>
                <li><span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg></span> Business &amp; Engineering (N4–N6)</li>
                <li><span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg></span> {campus.label} campus / online study options</li>
                <li><span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg></span> R100 application fee</li>
              </ul>
              <Link to="/apply/college" className="btn btn-primary">Apply for College <IconArrowRight size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Need help?</p>
            <h2 className="section-heading">We're here to help you apply.</h2>
            <p className="section-lead">Contact the {brandName} admissions team at the {campus.label} campus if you have questions about programmes, documents or fees.</p>
          </div>
          <div className="cta-actions">
            {contact.whatsappLink && <a href={contact.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-primary">WhatsApp Admissions</a>}
            {contact.phone && <a href={`tel:${contact.phoneTel}`} className="btn btn-outline">Call {contact.phone}</a>}
            <Link to="/contact" className="btn btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
