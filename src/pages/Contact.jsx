import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { post } from '../utils/api.js';
import { IconMail, IconPhone, IconMapPin, IconClock } from '../components/Icons.jsx';
import { useSchool, campusList } from '../context/SchoolContext.jsx';
import '../styles/pages.css';

const initial = { name: '', email: '', phone: '', subject: 'General enquiry', message: '' };

export default function Contact() {
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { campusId, campus, division, divisionLabel, brandName, contact, setCampus } = useSchool();

  function set(field, value) { setForm(p => ({ ...p, [field]: value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSuccess('');
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    const phone = form.phone.trim();
    if (!name || !email || !message) {
      setError('Please fill in your name, email and message.');
      return;
    }
    if (name.length < 2 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(name) || (name.match(/[A-Za-zÀ-ÿ]/g) || []).length < 2) {
      setError('Please enter your full name (letters only).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address (e.g. name@example.com).');
      return;
    }
    if (phone && (phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15)) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (message.length < 10) {
      setError('Please add a bit more detail to your message (at least 10 characters).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await post('/api/contact', { ...form, name, email, phone, message, campus: campusId, division });
      setSuccess(res.message || 'Message sent.');
      setForm(initial);
    } catch (err) {
      setError(err.message || 'Could not send message.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="contact-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">Contact</span></div>
          <p className="section-label">Contact Us</p>
          <h1>Let's talk.</h1>
          <p>Have a question about admissions, fees, or the shop? We're here to help at the {campus.label} campus.</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div style={{ marginBottom: '28px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--ink-700)' }}>Campus:</span>
            {campusList.map(c => (
              <button key={c.id} className={`filter-pill ${campusId === c.id ? 'active' : ''}`} onClick={() => setCampus(c.id)}>{c.label} Campus</button>
            ))}
          </div>

          <div className="contact-grid">
            <div>
              <div className="contact-card" style={{ borderColor: 'rgba(35,69,122,0.25)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <h3>{campus.label} Campus</h3>
                  <span className="pill">{divisionLabel}</span>
                </div>
                <p style={{ fontSize: '14px', color: 'var(--ink-500)', marginBottom: '16px', marginTop: '-8px' }}>{campus.region} · {brandName}</p>
                <div className="contact-detail">
                  <span className="contact-detail-icon"><IconMapPin /></span>
                  <div><h4>Location</h4><p>{contact.addressDetail || contact.address}</p></div>
                </div>
                <div className="contact-detail">
                  <span className="contact-detail-icon"><IconPhone /></span>
                  <div>
                    <h4>Phone / WhatsApp</h4>
                    {contact.phone && <p><a href={`tel:${contact.phoneTel}`}>{contact.phone}</a></p>}
                    {contact.whatsapp && <p><a href={contact.whatsappLink} target="_blank" rel="noreferrer">{contact.whatsapp} (WhatsApp)</a></p>}
                    {contact.whatsapp2 && <p><a href={contact.whatsapp2Link} target="_blank" rel="noreferrer">{contact.whatsapp2} (WhatsApp)</a></p>}
                  </div>
                </div>
                {contact.email && (
                  <div className="contact-detail">
                    <span className="contact-detail-icon"><IconMail /></span>
                    <div><h4>Email</h4><p><a href={`mailto:${contact.email}`}>{contact.email}</a></p></div>
                  </div>
                )}
                <div className="contact-detail">
                  <span className="contact-detail-icon"><IconClock /></span>
                  <div><h4>Office hours</h4><p>Monday – Friday: 08:00 – 16:30<br />Saturday: By appointment</p></div>
                </div>
                {contact.note && <div className="notice notice-info" style={{ marginTop: '16px' }}>{contact.note}</div>}
              </div>

              <div className="contact-card" style={{ marginTop: '20px' }}>
                <h3>Quick actions</h3>
                <div className="contact-quick-actions">
                  <a className="contact-quick-action" href={contact.whatsappLink} target="_blank" rel="noreferrer">
                    <span className="cqa-icon cqa-wa" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.66.15-.2.3-.76.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.91-2.2-.24-.58-.48-.5-.66-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.02 2a9.9 9.9 0 0 0-8.48 15.06L2.4 21.6l4.67-1.12A9.9 9.9 0 1 0 12.02 2zm0 18.03a8.1 8.1 0 0 1-4.13-1.13l-.3-.17-2.77.67.73-2.7-.2-.31a8.12 8.12 0 1 1 6.67 3.64z"/></svg></span>
                    <span><strong>WhatsApp us</strong><span>Quick answers on WhatsApp</span></span>
                  </a>
                  <a className="contact-quick-action" href={`tel:${contact.phoneTel}`}>
                    <span className="cqa-icon cqa-call" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="20" height="20"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12.81 19.79 19.79 0 0 1 1.08 4.16 2 2 0 0 1 3.06 2h3a2 2 0 0 1 2 1.72c.13 1 .37 1.98.72 2.92a2 2 0 0 1-.45 2.11L7.09 10a16 16 0 0 0 6.91 6.91l1.27-1.27a2 2 0 0 1 2.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0 1 22 17.92z"/></svg></span>
                    <span><strong>Call us</strong><span>{contact.phone}</span></span>
                  </a>
                  <Link className="contact-quick-action" to="/apply">
                    <span className="cqa-icon cqa-apply" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="20" height="20"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg></span>
                    <span><strong>Apply online</strong><span>Start your application</span></span>
                  </Link>
                  <Link className="contact-quick-action" to="/shop">
                    <span className="cqa-icon cqa-shop" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="20" height="20"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg></span>
                    <span><strong>Shop</strong><span>Uniforms & stationery</span></span>
                  </Link>
                </div>
              </div>
            </div>

            <div className="contact-card">
              <h3>Send us a message</h3>
              <p style={{ fontSize: '15px', color: 'var(--ink-700)', lineHeight: '1.75', marginBottom: '24px' }}>We’ll get back to you within 1–2 working days. Your enquiry will be for the <strong>{campus.label}</strong> campus.</p>

              {error && <div className="notice notice-error" style={{ marginBottom: '18px' }}>{error}</div>}
              {success && <div className="notice notice-success" style={{ marginBottom: '18px' }}>{success}</div>}

              <form onSubmit={handleSubmit}>
                <div className="field">
                  <label className="field-label" htmlFor="cname">Full name <span className="req">*</span></label>
                  <input id="cname" value={form.name} onChange={e=>set('name', e.target.value)} required minLength={2} maxLength={80} autoComplete="name" placeholder="Your full name" />
                </div>
                <div className="field-row">
                  <div className="field">
                    <label className="field-label" htmlFor="cemail">Email address <span className="req">*</span></label>
                    <input id="cemail" type="email" value={form.email} onChange={e=>set('email', e.target.value)} required maxLength={160} autoComplete="email" placeholder="you@example.com" />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="cphone">Phone number</label>
                    <input id="cphone" type="tel" value={form.phone} onChange={e=>set('phone', e.target.value)} minLength={7} maxLength={20} autoComplete="tel" placeholder="e.g. 079 123 4567" />
                  </div>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="csubject">Subject</label>
                  <select id="csubject" value={form.subject} onChange={e=>set('subject', e.target.value)}>
                    <option>General enquiry</option>
                    <option>Admissions</option>
                    <option>Fees &amp; finance</option>
                    <option>Uniforms &amp; shop</option>
                    <option>Online learning</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="cmessage">Message <span className="req">*</span></label>
                  <textarea id="cmessage" value={form.message} onChange={e=>set('message', e.target.value)} required minLength={10} maxLength={4000} placeholder="How can we help you?" rows={6} />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
