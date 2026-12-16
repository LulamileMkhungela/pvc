import { applicationLink } from '../utils/programmeSelection.js';
import { SchoolProgrammeList } from './SchoolProgrammes.jsx';
import AdmissionGuidance from '../components/AdmissionGuidance.jsx';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import '../styles/pages.css';

const categories = [
  {
    id: 'business',
    name: 'Business Studies',
    level: 'N4–N6',
    duration: '18 months',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&q=75&fit=crop&auto=format',
    fallback: '/images/hero/hero-students.jpg',
    description: 'Accredited business programmes that build management, finance and office skills for the workplace.',
    requirements: 'Illustrative Grade 12 subject and mark examples are shown for each course below; they are not official admission requirements.',
    fees: 'R100 application fee (non-refundable). Tuition/registration fees depend on course and level — contact admissions for the official fee schedule and payment plan.',
    applyTo: '/apply/college',
    brochure: '/downloads/college-prospectus.html',
    courses: [
      { name: 'Management Assistant', subjects: ['Communication', 'Office Practice', 'Computer Practice', 'Information Processing'], careers: 'Office administrator, personal assistant, receptionist, admin clerk.' },
      { name: 'Financial Management', subjects: ['Financial Accounting', 'Computerised Financial Systems', 'Management Communication', 'Cost & Management Accounting'], careers: 'Bookkeeper, accounts clerk, finance assistant, junior accountant.' },
      { name: 'Public Management', subjects: ['Public Administration', 'Municipal Administration', 'Public Finance', 'Management Communication'], careers: 'Public service admin, municipal officer, government clerk.' },
      { name: 'Public Relations', subjects: ['Communication', 'Public Relations', 'Office Practice', 'Information Processing'], careers: 'PR assistant, communications officer, customer relations.' },
      { name: 'Business Management', subjects: ['Entrepreneurship', 'Management', 'Financial Accounting', 'Sales Management'], careers: 'Supervisor, business admin, sales coordinator, small business owner.' },
      { name: 'Human Resource Management', subjects: ['Personnel Management', 'Labour Relations', 'Management Communication', 'Computer Practice'], careers: 'HR assistant, recruiter admin, payroll/admin support.' },
    ],
  },
  {
    id: 'engineering',
    name: 'Engineering Studies',
    level: 'N4–N6',
    duration: '9 months per level',
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1000&q=75&fit=crop&auto=format',
    fallback: '/images/hero/college-workshop.jpg',
    description: 'Hands-on engineering training with practical workshop experience.',
    requirements: 'Requirements vary by engineering course, campus and level. See the Grade 12 guidance below.',
    fees: 'R100 application fee (non-refundable). Tuition/registration fees depend on course and level — contact admissions for the official fee schedule and payment plan.',
    applyTo: '/apply/college',
    brochure: '/downloads/college-prospectus.html',
    courses: [
      { name: 'Electrical Engineering', subjects: ['Mathematics', 'Engineering Science', 'Industrial Electronics', 'Electrotechnics'], careers: 'Electrical assistant, technician pathway, maintenance, artisan pathway.' },
      { name: 'Mechanical Engineering', subjects: ['Mathematics', 'Engineering Science', 'Mechanotechnics', 'Mechanical Draughting'], careers: 'Mechanical assistant, fitter/turner pathway, workshop technician pathway.' },
    ],
  },
  {
    id: 'it',
    name: 'IT & Online Learning',
    level: 'Certificate / Short programme',
    duration: 'Flexible (online)',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1000&q=75&fit=crop&auto=format',
    fallback: '/images/hero/online-learning.jpg',
    description: 'Cisco-aligned IT and networking skills you can study from anywhere in South Africa.',
    requirements: 'See the illustrative Grade 12 requirements below; they are not official admission requirements.',
    fees: 'R100 application fee (non-refundable). Programme fees depend on course — contact admissions for the official fee schedule.',
    applyTo: '/apply/college',
    brochure: '/downloads/college-prospectus.html',
    courses: [
      { name: 'Cisco IT / Networking (Online)', subjects: ['Networking fundamentals', 'IT support', 'Cybersecurity basics', 'Hands-on labs'], careers: 'IT support, network technician pathway, junior IT roles.' },
    ],
  },
  {
    id: 'learnerships',
    name: 'Learnerships & Skills Programmes',
    level: 'Skills / Learnerships',
    duration: 'Varies by programme',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1000&q=75&fit=crop&auto=format',
    fallback: '/images/hero/college-workshop.jpg',
    description: 'Practical learnerships and skills programmes designed to improve employability and workplace readiness.',
    requirements: 'Illustrative example: Grade 12 with English 40%. Programme-specific requirements have not been set.',
    fees: 'Fees/funding depend on the programme. Contact admissions for the latest fee structure and any funded opportunities.',
    applyTo: '/contact',
    brochure: '/downloads/college-prospectus.html',
    courses: [
      { name: 'Skills development programmes', subjects: ['Workplace readiness', 'Practical skills training', 'Programme-specific modules'], careers: 'Improved employability, workplace experience and career pathways.' },
      { name: 'Learnership opportunities', subjects: ['Structured learning', 'Practical workplace exposure', 'Programme-specific outcomes'], careers: 'Skills recognition and job-readiness in relevant fields.' },
    ],
  },
  {
    id: 'highschool',
    name: 'High School (CAPS)',
    level: 'Grades 8–12',
    duration: 'Per school year',
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1000&q=75&fit=crop&auto=format',
    fallback: '/images/hero/highschool-learners.jpg',
    description: 'CAPS-aligned education in a safe, supportive environment for Grades 8–12.',
    requirements: 'Completed application, latest school report, learner ID/birth certificate, parent/guardian ID, proof of residence, proof of R100 application fee payment.',
    fees: 'R100 application fee (non-refundable). School fees confirmed by the admissions office for the relevant grade/year.',
    applyTo: '/apply/high-school',
    brochure: '/downloads/high-school-prospectus.html',
    courses: [
      { name: 'Senior Phase (Grades 8–9)', subjects: ['Languages', 'Mathematics', 'Natural Sciences', 'Social Sciences', 'Technology', 'EMS', 'Arts & Culture', 'Life Orientation'], careers: 'Builds the foundation for FET subject choices and matric.' },
      { name: 'FET Phase (Grades 10–12)', subjects: ['CAPS subject choices (per stream/grade)', 'Languages', 'Mathematics / Maths Literacy', 'Life Orientation', 'Elective subjects'], careers: 'Prepares learners for matric, further study and career pathways.' },
    ],
  },
  {
    id: 'occupational',
    name: 'Occupational Qualifications',
    level: 'QCTO-aligned',
    duration: 'Coming 2027',
    image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=1000&q=75&fit=crop&auto=format',
    fallback: '/images/hero/college-workshop.jpg',
    description: 'Workplace-ready occupational qualifications for in-demand careers (coming soon).',
    requirements: 'To be confirmed per qualification. Register your interest for updates.',
    fees: 'To be confirmed. Contact admissions to register interest.',
    applyTo: '/contact',
    brochure: '/downloads/college-prospectus.html',
    courses: [
      { name: 'Occupational programmes (2027)', subjects: ['Programme details to be announced'], careers: 'Practical, workplace-focused career pathways.' },
    ],
  },
];

function GridIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>;
}
function ListIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>;
}

function ProgrammeCard({ cat, view }) {
  const [open, setOpen] = useState(false);
  const isList = view === 'list';

  const img = (
    <div className={isList ? 'course-card-thumb' : 'course-card-media'}>
      <img
        src={cat.image}
        alt={cat.name}
        loading="lazy"
        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = cat.fallback || '/images/hero/hero-students.jpg'; }}
      />
      <span className="course-card-level">{cat.level}</span>
    </div>
  );

  const body = (
    <div className="course-card-body">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: '0 0 6px', fontSize: '12px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{cat.duration}</p>
          <h3 style={{ fontSize: isList ? '20px' : '22px', marginBottom: '8px' }}>{cat.name}</h3>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-700)', lineHeight: '1.7' }}>{cat.description}</p>
        </div>
        <button type="button" className="btn btn-outline" style={{ padding: '10px 14px', minHeight: 'auto', flexShrink: 0 }} onClick={() => setOpen(v => !v)}>
          {open ? 'Hide details' : 'View courses'}
        </button>
      </div>

      {open && (
        <div style={{ marginTop: '18px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
          <div style={{ marginBottom: '16px' }}>
            <p style={{ fontSize: '14px', marginBottom: '8px' }}><strong>Requirements:</strong> {cat.requirements}</p>
            <p style={{ fontSize: '14px', marginBottom: '0' }}><strong>Fee structure:</strong> {cat.fees}</p>
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            {cat.courses.map((course) => (
              <div key={course.name} style={{ padding: '14px 16px', background: '#f8f9fb', border: '1px solid var(--line-light)', borderRadius: '6px' }}>
                <h4 style={{ fontSize: '15px', margin: '0 0 6px', color: 'var(--ink)' }}>{course.name}</h4>
                {['business', 'engineering', 'it'].includes(cat.id) && <AdmissionGuidance course={course.name} />}
                <p style={{ fontSize: '13px', margin: '0 0 4px', color: 'var(--ink-700)', lineHeight: '1.65' }}><strong>Course modules (not Grade 12 subjects):</strong> {course.subjects.join(', ')}.</p>
                <p style={{ fontSize: '13px', margin: 0, color: 'var(--ink-700)', lineHeight: '1.65' }}><strong>Career/outcome:</strong> {course.careers}</p>
                {['business', 'engineering', 'it'].includes(cat.id) && <Link className="link-btn" to={applicationLink(cat.id, course.name)}>Apply for {course.name}</Link>}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '16px' }}>
            <a className="btn btn-outline" href={cat.brochure} download style={{ padding: '10px 14px', minHeight: 'auto' }}>Download prospectus</a>
            <Link className="btn btn-primary" to={['business', 'engineering', 'it'].includes(cat.id) ? applicationLink(cat.id, cat.courses.length === 1 ? cat.courses[0].name : '') : cat.applyTo} style={{ padding: '10px 14px', minHeight: 'auto' }}>{cat.id === 'occupational' ? 'Register interest' : 'Apply now'}</Link>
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
          {body}
        </div>
      </div>
    );
  }

  return (
    <div className="feature-card course-card course-card-grid">
      {img}
      {body}
    </div>
  );
}

export default function Programmes() {
  const { isHighSchool, campus } = useSchool();
  const [view, setView] = useState('grid');

  const ordered = categories.filter(cat => cat.id !== 'highschool');
  if (isHighSchool) return <SchoolProgrammeList />;

  return (
    <div className="programmes-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">Programmes</span></div>
          <p className="section-label">Our Programmes</p>
          <h1>Find the programme that fits your future.</h1>
          <p>{isHighSchool ? `High School and learning options for the ${campus.label} campus.` : `College programmes and learning options for the ${campus.label} campus.`}</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">Programmes</p>
              <h2 className="section-heading">Courses, requirements & fees.</h2>
              <p className="section-lead" style={{ marginTop: '10px' }}>Open a category to see all courses/sub-courses, requirements and fee structure.</p>
            </div>
            <div className="view-toggle" aria-label="View mode">
              <button type="button" className={`view-toggle-btn ${view === 'grid' ? 'active' : ''}`} onClick={() => setView('grid')} aria-pressed={view === 'grid'} aria-label="Grid view"><GridIcon /><span>Grid</span></button>
              <button type="button" className={`view-toggle-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')} aria-pressed={view === 'list'} aria-label="List view"><ListIcon /><span>List</span></button>
            </div>
          </div>

          <div className={view === 'grid' ? 'courses-grid' : 'courses-list'}>
            {ordered.map((cat) => <ProgrammeCard key={cat.id} cat={cat} view={view} />)}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Need help choosing?</p>
            <h2 className="section-heading">We'll help you find the right fit.</h2>
            <p className="section-lead">Talk to our admissions team for guidance on programmes, requirements and fees.</p>
          </div>
          <div className="cta-actions">
            <Link to="/contact" className="btn btn-primary">Talk to Admissions</Link>
            <Link to="/apply" className="btn btn-outline">Apply Now</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
