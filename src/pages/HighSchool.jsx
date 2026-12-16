import React from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import { HIGH_SCHOOL_PHOTO, hideUnavailablePhoto } from '../utils/schoolPhotos.js';
import '../styles/pages.css';

function CheckIcon() {
  return <span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg></span>;
}

export default function HighSchool() {
  const { campus, contact, setCampus } = useSchool();
  if (!campus.hasHighSchool) {
    return (
      <div className="container" style={{ padding: '80px 0' }}>
        <div className="cart-empty">
          <h2>Plainview High School is not available at the selected campus</h2>
          <p>Switch campus to view High School information and applications.</p>
          <button className="btn btn-primary" onClick={() => setCampus('mthatha')}>Switch campus</button>
        </div>
      </div>
    );
  }
  return (
    <div className="highschool-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">High School</span></div>
          <p className="section-label">Plainview High School · {campus.label} Campus</p>
          <h1>A strong foundation for a brighter future.</h1>
          <p>CAPS-aligned education for Grades 8–12 at the {campus.label} campus. Registered with the Department of Basic Education (DBE) with Umalusi quality assurance — a safe, supportive environment where every learner grows in confidence and academic excellence.</p>
          <div className="page-hero-actions">
            <Link to="/apply/high-school" className="btn btn-gold">Apply for 2027</Link>
            <a href="/downloads/high-school-prospectus.html" download className="btn btn-outline-white">Download Prospectus</a>
            <Link to="/shop" className="btn btn-outline-white">Shop Uniforms</Link>
          </div>
        </div>
      </section>

      <section className="split">
        <div className="split-media">
          <img src={HIGH_SCHOOL_PHOTO} alt="Image published for High School on the Plainview website" onError={hideUnavailablePhoto} />
        </div>
        <div className="split-content">
          <p className="section-label">Welcome to Plainview High School</p>
          <h2 className="section-heading">Where every learner is <span className="green">seen, supported and challenged.</span></h2>
          <p className="section-lead">
            Plainview High School offers a full CAPS curriculum for Grades 8 to 12. We combine strong academics with caring educators, a disciplined environment and the support learners need to reach their full potential.
          </p>
          <p className="section-lead" style={{ marginTop: '-8px' }}>
            From the first day of Grade 8 to the final matric exam, we walk the journey with our learners and their families.
          </p>
          <ul className="check-list">
            <li><CheckIcon /> Registered with Department of Basic Education (DBE), CAPS-aligned (Grades 8–12)</li>
            <li><CheckIcon /> Dedicated, caring educators</li>
            <li><CheckIcon /> Safe and disciplined learning environment at the {campus.label} campus</li>
            <li><CheckIcon /> Academic support and progress tracking</li>
          </ul>
          <div className="split-actions">
            <Link to="/apply/high-school" className="btn btn-primary">Apply Now</Link>
            <Link to="/contact" className="btn btn-outline">Enquire</Link>
          </div>
        </div>
      </section>

      <section className="shop-section-alt">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 48px' }}>
            <p className="section-label centered">Why Plainview High School</p>
            <h2 className="section-heading">Built for growth, inside and outside the classroom.</h2>
          </div>
          <div className="cards-4">
            <div className="feature-card">
              <div className="feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></div>
              <h3>CAPS Curriculum</h3>
              <p>A complete, nationally aligned curriculum that prepares learners for matric and future studies.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon gold"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
              <h3>Safe Environment</h3>
              <p>A structured, values-driven school culture where learners feel safe and ready to learn.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
              <h3>Caring Educators</h3>
              <p>Dedicated teachers who take the time to understand each learner and support their progress.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon gold"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg></div>
              <h3>Holistic Development</h3>
              <p>Academics, leadership, clubs and sports — developing well-rounded young South Africans.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="split" style={{ minHeight: 'auto', border: '1px solid var(--line)', borderRadius: '4px', overflow: 'hidden' }}>
            <div className="split-content" style={{ background: 'var(--cream-warm)' }}>
              <p className="section-label">Grades &amp; admissions</p>
              <h2 className="section-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)' }}>Enrolling for 2027.</h2>
              <p className="section-lead">Applications are open for Grades 8–12 at Plainview High School. Give your child a strong start in a school that cares.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0', marginTop: '8px' }}>
                {[
                  ['Grades', 'Grade 8 – Grade 12'],
                  ['Curriculum', 'CAPS-aligned'],
                  ['School year', '2027 applications open'],
                  ['Application fee', 'R100 (non-refundable)'],
                  ['Location', `${campus.label}, ${campus.region}`],
                ].map(([k,v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', padding: '14px 0', borderBottom: '1px solid var(--line)', fontSize: '15px' }}>
                    <span style={{ color: 'var(--ink-500)' }}>{k}</span>
                    <span style={{ color: 'var(--ink)', fontWeight: 600, textAlign: 'right' }}>{v}</span>
                  </div>
                ))}
              </div>
              <div className="split-actions">
                <Link to="/apply/high-school" className="btn btn-primary">Apply for High School</Link>
                <a href="/downloads/high-school-prospectus.html" download className="btn btn-outline">Prospectus</a>
              </div>
            </div>
            <div className="split-content">
              <p className="section-label">School uniform</p>
              <h2 className="section-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)' }}>Get the official Plainview uniform online.</h2>
              <p className="section-lead">
                Shop official Plainview High School uniforms, sportswear and stationery right here. Choose the right size, pay securely with Yoco, or pay at school when you collect.
              </p>
              <ul className="check-list">
                <li><CheckIcon /> Official school uniforms (boys & girls)</li>
                <li><CheckIcon /> Sports & PE kit</li>
                <li><CheckIcon /> Matric jackets & hoodies</li>
                <li><CheckIcon /> Stationery & school bags</li>
              </ul>
              <div className="split-actions">
                <Link to="/shop" className="btn btn-primary">Shop Uniforms</Link>
                <Link to="/shop" className="btn btn-outline">Visit Shop</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <p className="section-label">Explore learning pathways</p>
          <h2 className="section-heading">School programmes, grade by grade.</h2>
          <p className="section-lead">Explore full-time grades, example subjects and fees, and concept matric rewrite pathways. Additional grades and rewrite options are not confirmed Plainview offerings.</p>
          <div className="split-actions">
            <Link className="btn btn-primary" to="/programmes">View school programmes</Link>
            <Link className="btn btn-outline" to="/school/rewrite">Matric rewrite</Link>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Give your child a strong start</p>
            <h2 className="section-heading">Apply to Plainview High School.</h2>
            <p className="section-lead">Applications for the 2027 academic year are open. Our admissions team is ready to assist you.</p>
          </div>
          <div className="cta-actions">
            <Link to="/apply/high-school" className="btn btn-primary">Apply Now</Link>
            <a href={contact.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-outline">WhatsApp Admissions</a>
          </div>
        </div>
      </section>
    </div>
  );
}
