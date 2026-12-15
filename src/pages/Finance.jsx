import React from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import '../styles/pages.css';

function Check() {
  return <span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg></span>;
}

export default function Finance() {
  const { campus, contact, brandName, isHighSchool, divisionLabel } = useSchool();
  return (
    <div className="finance-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">Finance</span></div>
          <p className="section-label">Fees &amp; Finance · {campus.label} {divisionLabel}</p>
          <h1>Affordable education, with flexible options.</h1>
          <p>Quality education should be within reach. Here’s how fees, payments and education finance work for {brandName} at the {campus.label} campus.</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="cards-3" style={{ marginBottom: '32px' }}>
            <div className="feature-card">
              <p className="pill" style={{ marginBottom: '16px', display: 'inline-flex' }}>Application</p>
              <h3 style={{ marginBottom: '8px' }}>Application Fee</h3>
              <p style={{ fontFamily: 'var(--serif)', fontSize: '42px', color: 'var(--green-900)', lineHeight: 1, marginBottom: '12px' }}>R100</p>
              <p>A once-off, non-refundable application fee is required to process your application. Banking/payment details are shared during the application process.</p>
            </div>

            {isHighSchool ? (
              <>
                <div className="feature-card">
                  <p className="pill pill-gold" style={{ marginBottom: '16px', display: 'inline-flex' }}>High School</p>
                  <h3 style={{ marginBottom: '8px' }}>School Fees (Grades 8–12)</h3>
                  <p style={{ fontFamily: 'var(--serif)', fontSize: '32px', color: 'var(--green-900)', lineHeight: 1.1, marginBottom: '12px' }}>Per year</p>
                  <p>School fees are confirmed by the admissions office for the relevant grade and year. Contact us for the official fee schedule and payment plan.</p>
                </div>
                <div className="feature-card">
                  <p className="pill" style={{ marginBottom: '16px', display: 'inline-flex' }}>What to budget for</p>
                  <h3 style={{ marginBottom: '8px' }}>Uniform &amp; stationery</h3>
                  <p style={{ fontFamily: 'var(--serif)', fontSize: '32px', color: 'var(--green-900)', lineHeight: 1.1, marginBottom: '12px' }}>Shop online</p>
                  <p>Official {campus.label} High School uniform and stationery are available in the Plainview Shop. Pay with Yoco, cash on delivery, or at school on collection.</p>
                </div>
              </>
            ) : (
              <>
                <div className="feature-card">
                  <p className="pill pill-gold" style={{ marginBottom: '16px', display: 'inline-flex' }}>Business</p>
                  <h3 style={{ marginBottom: '8px' }}>Business Programmes</h3>
                  <p style={{ fontFamily: 'var(--serif)', fontSize: '32px', color: 'var(--green-900)', lineHeight: 1.1, marginBottom: '12px' }}>18 Months</p>
                  <p>N4–N6 Business programmes including Management Assistant, Financial Management, HR, Public Management and more. Contact us for the full fee schedule.</p>
                </div>
                <div className="feature-card">
                  <p className="pill" style={{ marginBottom: '16px', display: 'inline-flex' }}>Engineering</p>
                  <h3 style={{ marginBottom: '8px' }}>Engineering Programmes</h3>
                  <p style={{ fontFamily: 'var(--serif)', fontSize: '32px', color: 'var(--green-900)', lineHeight: 1.1, marginBottom: '12px' }}>9 Months</p>
                  <p>N4–N6 Electrical and Mechanical Engineering programmes with practical workshop training. Contact us for the full fee schedule.</p>
                </div>
              </>
            )}
          </div>

          <div className="notice notice-info" style={{ marginBottom: '24px' }}>
            <strong>Need the full fee schedule?</strong> Contact the {brandName} admissions team for the latest fees, payment plans and registration details for the {campus.label} campus. {contact.phone ? <>Call <a href={`tel:${contact.phoneTel}`} style={{ fontWeight: 700, textDecoration: 'underline' }}>{contact.phone}</a>.</> : null} {contact.email ? <> Email <a href={`mailto:${contact.email}`} style={{ fontWeight: 700, textDecoration: 'underline' }}>{contact.email}</a>.</> : null}
          </div>
        </div>
      </section>

      <section className="shop-section-alt">
        <div className="container">
          <div className="split" style={{ minHeight: 'auto', border: '1px solid var(--line)', borderRadius: '4px', overflow: 'hidden' }}>
            <div className="split-content">
              <p className="section-label">Payment options</p>
              <h2 className="section-heading" style={{ fontSize: 'clamp(1.8rem,4vw,2.8rem)' }}>Ways to pay.</h2>
              <ul className="check-list">
                <li><Check /> <span><strong>Campus payment</strong> — pay at the {campus.label} {divisionLabel.toLowerCase()} campus.</span></li>
                <li><Check /> <span><strong>EFT / Bank deposit</strong> — banking details are provided on your invoice or acceptance letter.</span></li>
                <li><Check /> <span><strong>Payment arrangements</strong> — speak to admissions about structured payment options.</span></li>
                <li><Check /> <span><strong>Shop payments</strong> — for uniform/stationery, pay online via Yoco, cash on delivery, or pay at school on collection.</span></li>
              </ul>
              <div className="split-actions">
                <Link to="/contact" className="btn btn-primary">Enquire About Fees</Link>
                <Link to="/shop" className="btn btn-outline">Visit the Shop</Link>
              </div>
            </div>
            <div className="split-content green">
              <p className="section-label light">Banking partner</p>
              <h2 className="section-heading" style={{ fontSize: 'clamp(1.8rem,4vw,2.8rem)' }}>Capitec education finance.</h2>
              <p className="section-lead">
                Plainview has a Capitec education finance partnership to help make studying more accessible. Eligible applicants can apply for education finance with flexible repayment terms.
              </p>
              <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '4px', padding: '24px', marginTop: '8px' }}>
                <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.72)', marginBottom: '8px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Capitec education finance (subject to approval)</p>
                <p style={{ fontFamily: 'var(--serif)', fontSize: '28px', color: 'var(--gold-400)', marginBottom: '8px', lineHeight: 1.2 }}>Up to R500,000</p>
                <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.84)', lineHeight: '1.75', margin: 0 }}>Get up to R500,000 education finance with up to 84 months to repay through our Capitec banking/education finance partnership. Terms, affordability and credit approval apply.</p>
              </div>
              <div className="split-actions">
                <Link to="/contact" className="btn btn-gold">Ask About Capitec Finance</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Invest in your future</p>
            <h2 className="section-heading">A qualification that pays you back.</h2>
            <p className="section-lead">Start with a R100 application and take the first step toward a career-ready qualification at the {campus.label} campus.</p>
          </div>
          <div className="cta-actions">
            <Link to="/apply" className="btn btn-primary">Apply Now</Link>
            <Link to="/contact" className="btn btn-outline">Contact Admissions</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
