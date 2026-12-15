import React from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';

function IconPhone() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12.81 19.79 19.79 0 0 1 1.08 4.16 2 2 0 0 1 3.06 2h3a2 2 0 0 1 2 1.72c.13 1 .37 1.98.72 2.92a2 2 0 0 1-.45 2.11L7.09 10a16 16 0 0 0 6.91 6.91l1.27-1.27a2 2 0 0 1 2.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0 1 22 17.92z"/></svg>;
}
function IconMail() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>;
}
function IconPin() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
}
function IconFb() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>;
}
function IconIg() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm0 2h10c1.66 0 3 1.34 3 3v10c0 1.66-1.34 3-3 3H7c-1.66 0-3-1.34-3-3V7c0-1.66 1.34-3 3-3zm11 1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/></svg>;
}
function IconX() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
}
function IconWa() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.66.15-.2.3-.76.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.91-2.2-.24-.58-.48-.5-.66-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.02 2a9.9 9.9 0 0 0-8.48 15.06L2.4 21.6l4.67-1.12A9.9 9.9 0 1 0 12.02 2zm0 18.03a8.1 8.1 0 0 1-4.13-1.13l-.3-.17-2.77.67.73-2.7-.2-.31a8.12 8.12 0 1 1 6.67 3.64z"/></svg>;
}

export default function Footer() {
  const { campus, division, divisionLabel, brandName, logo, contact } = useSchool();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo-link" aria-label={`${brandName} home`}>
              <img src={logo} alt={brandName} className="footer-logo-img" />
            </Link>
            <p className="footer-about">
              {division === 'highschool'
                ? `Plainview High School in ${campus.label} offers a supportive, CAPS-aligned education for Grades 8–12 — helping every learner grow in confidence and character.`
                : `Plainview College in ${campus.label} offers accredited, practical education that prepares students for real careers and further study.`}
            </p>
            <div className="footer-socials" aria-label="Social media">
              <a href="https://www.facebook.com/plainviewcollege" target="_blank" rel="noreferrer" aria-label="Facebook"><IconFb /></a>
              <a href="https://www.instagram.com/plainviewcollege" target="_blank" rel="noreferrer" aria-label="Instagram"><IconIg /></a>
              <a href="https://x.com/plainviewcollege" target="_blank" rel="noreferrer" aria-label="X"><IconX /></a>
              <a href={contact.whatsappLink} target="_blank" rel="noreferrer" aria-label="WhatsApp"><IconWa /></a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/programmes">Programmes</Link></li>
              <li><Link to="/study-online">Study Online</Link></li>
              <li><Link to="/news">News &amp; Events</Link></li>
              <li><Link to="/finance">Fees &amp; Finance</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Admissions &amp; Shop</h4>
            <ul>
              <li><Link to="/apply">Apply Now</Link></li>
              <li><Link to={division === 'highschool' ? '/apply/high-school' : '/apply/college'}>{divisionLabel} Application</Link></li>
              <li><Link to="/shop">Shop Uniforms &amp; Stationery</Link></li>
              <li><Link to="/cart">Your Cart</Link></li>
              <li><Link to="/contact">Ask a Question</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact ({campus.label} · {divisionLabel})</h4>
            <div className="footer-contact-block active-campus">
              <h5>{brandName} — {campus.label} Campus</h5>
              <p><IconPin /><span>{contact.addressDetail || contact.address}</span></p>
              {contact.phone && <a href={`tel:${contact.phoneTel}`}><IconPhone /><span>{contact.phone}</span></a>}
              {contact.whatsapp && <a href={contact.whatsappLink} target="_blank" rel="noreferrer"><IconWa /><span>{contact.whatsapp} (WhatsApp)</span></a>}
              {contact.whatsapp2 && <a href={contact.whatsapp2Link} target="_blank" rel="noreferrer"><IconWa /><span>{contact.whatsapp2} (WhatsApp)</span></a>}
              {contact.email && <a href={`mailto:${contact.email}`}><IconMail /><span>{contact.email}</span></a>}
              {contact.note ? <p className="footer-note">{contact.note}</p> : null}
            </div>
          </div>
        </div>


        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {brandName} — {campus.label} Campus. All rights reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/finance">Fees</Link>
            <Link to="/apply">Apply</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/shop">Shop</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
