import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/pages.css';

function CheckIcon() {
  return <span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg></span>;
}

export default function StudyOnline() {
  return (
    <div className="study-online-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">Study Online</span></div>
          <p className="section-label">Cisco Online Learning</p>
          <h1>Learn from anywhere in South Africa.</h1>
          <p>Build in-demand IT and digital skills through Cisco-aligned online classes — with live sessions, practical labs and support from Plainview lecturers.</p>
          <div className="page-hero-actions">
            <Link to="/apply" className="btn btn-gold">Apply Now</Link>
            <Link to="/contact" className="btn btn-outline-white">Ask a Question</Link>
          </div>
        </div>
      </section>

      <section className="split">
        <div className="split-media">
          <img src="/images/hero/online-learning.jpg" alt="South African student studying online on a laptop" />
        </div>
        <div className="split-content">
          <p className="section-label">Online IT classes</p>
          <h2 className="section-heading">Cisco-aligned training, <span className="green">on your schedule.</span></h2>
          <p className="section-lead">
            Our online IT classes are powered by Cisco Networking Academy and delivered by qualified Plainview lecturers. Wherever you are in South Africa, you can access quality IT training from home.
          </p>
          <ul className="check-list">
            <li><CheckIcon /> Live virtual classrooms with real lecturers</li>
            <li><CheckIcon /> Cisco-aligned curriculum</li>
            <li><CheckIcon /> Hands-on practical labs</li>
            <li><CheckIcon /> Industry-recognised certificates</li>
            <li><CheckIcon /> Study at your own pace</li>
          </ul>
          <div className="split-actions">
            <Link to="/apply" className="btn btn-primary">Get Started</Link>
            <a href="https://www.netacad.com/" target="_blank" rel="noreferrer" className="btn btn-outline">Cisco NetAcad</a>
          </div>
        </div>
      </section>

      <section className="shop-section-alt">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 48px' }}>
            <p className="section-label centered">Why study online with Plainview</p>
            <h2 className="section-heading">Flexible. Practical. Recognised.</h2>
          </div>
          <div className="cards-3">
            <div className="feature-card">
              <div className="feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 4 9 15 15 0 0 1-4 9 15 15 0 0 1-4-9 15 15 0 0 1 4-9z"/></svg></div>
              <h3>Study Anywhere</h3>
              <p>No matter where you are in South Africa, you can access our online classes with just a device and internet connection.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon gold"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg></div>
              <h3>Hands-On Skills</h3>
              <p>Practical labs and real-world exercises make sure you're not just learning theory — you're building skills.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2l7 3v5c0 5.25-3.5 8.74-7 10-3.5-1.26-7-4.75-7-10V5l7-3z"/><path d="M9 12l2 2 4-5"/></svg></div>
              <h3>Recognised Certificates</h3>
              <p>Earn industry-recognised certificates that strengthen your CV and open doors in the IT field.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Ready to learn?</p>
            <h2 className="section-heading">Start your IT journey online.</h2>
            <p className="section-lead">Apply today and study from anywhere in South Africa with Plainview.</p>
          </div>
          <div className="cta-actions">
            <Link to="/apply" className="btn btn-primary">Apply Now</Link>
            <Link to="/contact" className="btn btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
