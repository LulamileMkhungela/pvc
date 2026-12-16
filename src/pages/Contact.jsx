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
    if (form.subject === 'Request a callback' && !phone) {
      setError('Please enter your phone number for a callback.');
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


            </div>

            <div className="contact-card">
              <h3>Send us a message</h3>
              <p style={{ fontSize: '15px', color: 'var(--ink-700)', lineHeight: '1.75', marginBottom: '24px' }}>Send a message about admissions, fees or other enquiries for <strong>{campus.label}</strong>. The preview cannot deliver messages to admissions; please use the contact details shown.</p>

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
                    <label className="field-label" htmlFor="cphone">Phone number {form.subject === 'Request a callback' && <span className="req">*</span>}</label>
                    <input id="cphone" type="tel" required={form.subject === 'Request a callback'} value={form.phone} onChange={e=>set('phone', e.target.value)} minLength={7} maxLength={20} autoComplete="tel" placeholder="e.g. 079 123 4567" />
                  </div>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="csubject">Subject</label>
                  <select id="csubject" value={form.subject} onChange={e=>set('subject', e.target.value)}>
                    <option>General enquiry</option>
                    <option>Admissions</option>
                    <option>Request a callback</option>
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
