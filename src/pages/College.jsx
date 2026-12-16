import { applicationLink } from '../utils/programmeSelection.js';
import AdmissionGuidance from '../components/AdmissionGuidance.jsx';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import '../styles/pages.css';

const businessCourses = [
  { name: 'Management Assistant (N4–N6)', duration: '18 months', level: 'N4–N6', criteria: 'See the illustrative entry requirements below.', subjects: ['Communication', 'Office Practice', 'Computer Practice', 'Information Processing'], careers: 'Office administrator, personal assistant, receptionist, admin clerk.', image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/hero-students.jpg' },
  { name: 'Financial Management (N4–N6)', duration: '18 months', level: 'N4–N6', criteria: 'See the illustrative entry requirements below.', subjects: ['Financial Accounting', 'Computerised Financial Systems', 'Management Communication', 'Cost & Management Accounting'], careers: 'Bookkeeper, accounts clerk, finance assistant, junior accountant.', image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/about-community.jpg' },
  { name: 'Public Management (N4–N6)', duration: '18 months', level: 'N4–N6', criteria: 'See the illustrative entry requirements below.', subjects: ['Public Administration', 'Municipal Administration', 'Public Finance', 'Management Communication'], careers: 'Public service admin, municipal officer, government clerk.', image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/hero-students.jpg' },
  { name: 'Public Relations (N4–N6)', duration: '18 months', level: 'N4–N6', criteria: 'See the illustrative entry requirements below.', subjects: ['Communication', 'Public Relations', 'Office Practice', 'Information Processing'], careers: 'PR assistant, communications officer, customer relations.', image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/about-community.jpg' },
  { name: 'Business Management (N4–N6)', duration: '18 months', level: 'N4–N6', criteria: 'See the illustrative entry requirements below.', subjects: ['Entrepreneurship', 'Management', 'Financial Accounting', 'Sales Management'], careers: 'Supervisor, business admin, sales coordinator, small business owner.', image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/hero-students.jpg' },
  { name: 'Human Resource Management (N4–N6)', duration: '18 months', level: 'N4–N6', criteria: 'See the illustrative entry requirements below.', subjects: ['Personnel Management', 'Labour Relations', 'Management Communication', 'Computer Practice'], careers: 'HR assistant, recruiter admin, payroll/admin support.', image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/about-community.jpg' },
];

const engineeringCourses = [
  { name: 'Electrical Engineering (N4–N6)', duration: '9 months per level', level: 'N4–N6', criteria: 'Check the Grade 12 subjects, marks and alternative qualifications below.', subjects: ['Mathematics', 'Engineering Science', 'Industrial Electronics', 'Electrotechnics'], careers: 'Electrical assistant, technician pathway, maintenance, artisan pathway.', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/college-workshop.jpg' },
  { name: 'Mechanical Engineering (N4–N6)', duration: '9 months per level', level: 'N4–N6', criteria: 'Check the Grade 12 subjects, marks and alternative qualifications below.', subjects: ['Mathematics', 'Engineering Science', 'Mechanotechnics', 'Mechanical Draughting'], careers: 'Mechanical assistant, fitter/turner pathway, workshop technician pathway.', image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/college-workshop.jpg' },
];

const itAndSkillsCourses = [
  { name: 'Cisco IT / Networking (Online)', duration: 'Flexible (online)', level: 'IT / Cisco', criteria: 'See the illustrative entry requirements below.', subjects: ['Networking fundamentals', 'IT support', 'Cybersecurity basics', 'Hands-on labs (Cisco-aligned)'], careers: 'IT support, network technician pathway, junior IT roles.', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/online-learning.jpg' },
  { name: 'Learnerships & Skills Programmes', duration: 'Varies by programme', level: 'Skills / Learnerships', criteria: 'Requirements vary by programme. Contact admissions for available learnerships, entry requirements and intake dates.', subjects: ['Workplace readiness', 'Practical skills training', 'Programme-specific modules', 'Structured workplace exposure (where applicable)'], careers: 'Improved employability, workplace experience and job-readiness.', image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=900&q=75&fit=crop&auto=format', fallback: '/images/hero/college-workshop.jpg' },
];

function GridIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>;
}
function ListIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>;
}

function CourseCard({ course, view }) {
  const [open, setOpen] = useState(false);
  const isList = view === 'list';

  const img = (
    <div className={isList ? 'course-card-thumb' : 'course-card-media'}>
      <img
        src={course.image}
        alt={course.name}
        loading="lazy"
        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = course.fallback || '/images/hero/college-workshop.jpg'; }}
      />
      <span className="course-card-level">{course.level}</span>
    </div>
  );

  const content = (
    <div className="course-card-body">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: isList ? 'flex-start' : 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: isList ? '20px' : '22px', marginBottom: '6px' }}>{course.name}</h3>
          <p style={{ margin: 0, color: 'var(--ink-500)', fontSize: '13px' }}>{course.duration} · {course.level}</p>
          {isList && !open && <p style={{ margin: '10px 0 0', fontSize: '14px', color: 'var(--ink-700)', lineHeight: '1.65' }}>{course.criteria}</p>}
        </div>
        <button type="button" className="btn btn-outline" style={{ padding: '10px 14px', minHeight: 'auto', flexShrink: 0 }} onClick={() => setOpen(v => !v)}>
          {open ? 'Hide details' : 'View details'}
        </button>
      </div>
      {open && (
        <div style={{ marginTop: '18px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
          <p style={{ fontSize: '14px', marginBottom: '10px' }}><strong>Entry criteria:</strong> {course.criteria}</p>
          <AdmissionGuidance course={course.name} />
          <p style={{ fontSize: '14px', marginBottom: '10px' }}><strong>Subjects / modules:</strong> {course.subjects.join(', ')}.</p>
          <p style={{ fontSize: '14px', marginBottom: '10px' }}><strong>Career opportunities:</strong> {course.careers}</p>
          <p style={{ fontSize: '14px', marginBottom: '10px' }}><strong>Fee structure:</strong> R100 application fee (non-refundable). Tuition/registration fees depend on programme and level — contact admissions for the official fee schedule and payment plan.</p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px' }}>
            <a className="btn btn-outline" href="/downloads/college-prospectus.html" download style={{ padding: '10px 14px', minHeight: 'auto' }}>Download prospectus</a>
            <Link className="btn btn-primary" to={course.name.startsWith('Learnerships') ? '/contact' : applicationLink(course.name.includes('Engineering') ? 'engineering' : course.name.startsWith('Cisco') ? 'it' : 'business', course.name)} style={{ padding: '10px 14px', minHeight: 'auto' }}>{course.name.startsWith('Learnerships') ? 'Enquire' : 'Apply'}</Link>
          </div>
        </div>
      )}
    </div>
  );

  if (isList) {
    return (
      <div className="feature-card course-card course-card-list">
        <div className="course-list-inner">
          {img}
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="feature-card course-card course-card-grid">
      {img}
      {content}
    </div>
  );
}

function ViewToggle({ view, setView }) {
  return (
    <div className="view-toggle" aria-label="View mode">
      <button type="button" className={`view-toggle-btn ${view === 'grid' ? 'active' : ''}`} onClick={() => setView('grid')} aria-pressed={view === 'grid'} aria-label="Grid view">
        <GridIcon /><span>Grid</span>
      </button>
      <button type="button" className={`view-toggle-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')} aria-pressed={view === 'list'} aria-label="List view">
        <ListIcon /><span>List</span>
      </button>
    </div>
  );
}

export default function College() {
  const { campus, campusId, contact } = useSchool();
  const [view, setView] = useState('grid');
  return (
    <div className="college-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">College</span></div>
          <p className="section-label">Plainview College · {campus.label} Campus</p>
          <h1>Accredited programmes for real-world careers.</h1>
          <p>Business, Engineering, IT and skills programmes for the {campus.label} campus. Registered with the Department of Higher Education &amp; Training (DHET), with QCTO-aligned quality assurance and Cisco Networking Academy IT training.</p>
          <div className="page-hero-actions">
            <Link to="/apply/college" className="btn btn-gold">Apply now</Link>
            <a href="/downloads/college-prospectus.html" download className="btn btn-outline-white">Download Prospectus</a>
          </div>
        </div>
      </section>

      <section className="shop-section" id="programmes">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">Business Studies</p>
              <h2 className="section-heading">Business courses (N4–N6).</h2>
              <p className="section-lead" style={{ marginTop: '10px' }}>18-month programmes with practical business and office skills.</p>
            </div>
            <ViewToggle view={view} setView={setView} />
          </div>
          <div className={view === 'grid' ? 'courses-grid' : 'courses-list'}>
            {businessCourses.map(c => <CourseCard key={c.name} course={c} view={view} />)}
          </div>
        </div>
      </section>

      <section className="shop-section-alt">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">Engineering Studies</p>
              <h2 className="section-heading">Engineering courses (N4–N6).</h2>
              <p className="section-lead" style={{ marginTop: '10px' }}>Hands-on workshop training and practical engineering skills.</p>
            </div>
            <ViewToggle view={view} setView={setView} />
          </div>
          <div className={view === 'grid' ? 'courses-grid' : 'courses-list'}>
            {engineeringCourses.map(c => <CourseCard key={c.name} course={c} view={view} />)}
          </div>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">IT, Learnerships & Skills</p>
              <h2 className="section-heading">More pathways to grow.</h2>
              <p className="section-lead" style={{ marginTop: '10px' }}>Cisco-aligned IT/online learning and learnerships/skills programmes at the {campus.label} campus.</p>
            </div>
            <ViewToggle view={view} setView={setView} />
          </div>
          <div className={view === 'grid' ? 'courses-grid' : 'courses-list'}>
            {itAndSkillsCourses.map(c => <CourseCard key={c.name} course={c} view={view} />)}
          </div>

          <div className="notice notice-info" style={{ marginTop: '20px' }}>
            <strong>Capitec education finance:</strong> Plainview’s banking partner. Eligible students can apply for up to R500,000 with up to 84 months to repay (subject to Capitec approval and terms). <Link to="/finance" style={{ fontWeight: 700, textDecoration: 'underline' }}>See finance options</Link>.
          </div>

          <div className="cards-2" style={{ marginTop: '24px' }}>
            <div className="feature-card" style={{ padding: '28px' }}>
              <p className="section-label">Fees & entry</p>
              <h3 style={{ fontSize: '28px', marginBottom: '12px' }}>Fee structure (guide)</h3>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {[
                  ['Application fee', 'R100 (non-refundable)'],
                  ['Registration / deposit', 'Contact admissions for your campus'],
                  ['Tuition fees', 'Depends on programme and level (contact admissions)'],
                  ['Payment plans', 'Available — ask admissions'],
                  ['Selected campus', `${campus.label}, ${campus.region}`],
                  ['Banking partner', 'Capitec education finance (subject to approval)'],
                ].map(([k,v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', padding: '12px 0', borderBottom: '1px solid var(--line)', fontSize: '14px' }}>
                    <span style={{ color: 'var(--ink-500)' }}>{k}</span>
                    <span style={{ color: 'var(--ink)', fontWeight: 600, textAlign: 'right' }}>{v}</span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '13px', color: 'var(--ink-500)', marginTop: '14px', lineHeight: '1.7' }}>Fees are a guide. Contact admissions for the latest official fee schedule.</p>
            </div>
            <div className="feature-card" style={{ padding: '28px' }}>
              <p className="section-label">Prospectus</p>
              <h3 style={{ fontSize: '28px', marginBottom: '12px' }}>Download course information</h3>
              <p style={{ fontSize: '15px', color: 'var(--ink-700)', lineHeight: '1.75', marginBottom: '18px' }}>Get the full Plainview College prospectus with courses, entry criteria and fee guide.</p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <a className="btn btn-primary" href="/downloads/college-prospectus.html" download>Download Prospectus</a>
                <Link className="btn btn-outline" to="/apply/college">Apply Now</Link>
              </div>
              <div className="notice notice-info" style={{ marginTop: '18px' }}>
                Need help choosing a course? WhatsApp admissions at <a href={contact.whatsappLink} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>{contact.whatsapp}</a>.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
