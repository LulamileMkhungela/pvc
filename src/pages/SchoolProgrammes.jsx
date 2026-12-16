import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import { schoolProgrammes, rewriteProgrammes } from '../utils/schoolProgrammes.js';
import { downloadSchoolDocument } from '../utils/schoolDownloads.js';
import { HIGH_SCHOOL_PHOTO, hideUnavailablePhoto } from '../utils/schoolPhotos.js';
import '../styles/pages.css';

function SchoolCard({ item }) {
  return <article className="feature-card school-programme-card">
    <div className="school-programme-img"><img src={HIGH_SCHOOL_PHOTO} alt="" loading="lazy" onError={hideUnavailablePhoto} /></div>
    <div className="school-programme-content">
      <p className="section-label">{item.phase}</p><h3>{item.name}</h3><p>{item.description}</p>
      <p><strong>Example fee:</strong> R{item.price.toLocaleString('en-ZA')} / month</p>
      <div className="school-card-actions"><Link className="btn btn-outline" to={`/school/programmes/${item.slug}`}>View details</Link>{item.grade && <Link className="btn btn-primary" to={`/apply/high-school?grade=${encodeURIComponent(item.grade)}`}>Apply</Link>}</div>
    </div>
  </article>;
}
function SchoolIntro({ title, description, campus }) {
  return <section className="page-hero"><div className="container">
    <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><Link to="/programmes">Programmes</Link><span className="sep">/</span><span className="current">{title}</span></div>
    <p className="section-label">{campus.label} · School programmes</p><h1>{title}</h1><p>{description}</p>
  </div></section>;
}
export function SchoolProgrammeList({ rewrite = false }) {
  const { campus, isHighSchool } = useSchool();
  const items = rewrite ? rewriteProgrammes : schoolProgrammes;
  if (!campus.hasHighSchool || !isHighSchool) return <section className="shop-section"><div className="container"><h1>School programmes</h1><p>Switch to an available High School campus to view school programmes.</p></div></section>;
  return <div><SchoolIntro campus={campus} title={rewrite ? 'Matric rewrite & upgrade' : 'Full-time school'} description={rewrite ? 'Explore example matric rewrite and adult learning pathways.' : 'Explore school phases and grade-by-grade details.'} />
    <section className="shop-section"><div className="container">
      <div className="school-programme-grid">{items.map(item => <SchoolCard key={item.slug} item={item} />)}</div>
      <div style={{ marginTop: 28 }}><Link to={rewrite ? '/programmes' : '/school/rewrite'} className="btn btn-outline">{rewrite ? 'Explore full-time school' : 'Explore matric rewrite'}</Link></div>
    </div></section>
  </div>;
}
function SubjectGroup({ title, subjects }) {
  return <section className="school-subject-group" aria-label={title}>
    <div className="school-subject-heading"><h3>{title}</h3><span>{subjects.length} subjects</span></div>
    <ul className="school-subject-list">{subjects.map(subject => <li key={subject}><span aria-hidden="true">✓</span>{subject}</li>)}</ul>
  </section>;
}
export function SchoolProgrammeDetail() {
  const { slug } = useParams();
  const { campus, isHighSchool } = useSchool();
  const item = [...schoolProgrammes, ...rewriteProgrammes].find(p => p.slug === slug);
  if (!campus.hasHighSchool || !isHighSchool) return <section className="shop-section"><div className="container"><h1>School programmes</h1><p>Switch to an available High School campus to view school programmes.</p></div></section>;
  if (slug === 'grade-7-9') return <Navigate to="/programmes" replace />;
  if (!item) return <section className="shop-section"><div className="container"><h1>Programme not found</h1><Link to="/programmes">View school programmes</Link></div></section>;
  const isRewrite = item.phase === 'Rewrite / upgrade';
  return <div><SchoolIntro campus={campus} title={item.name} description={item.description} />
    <section className="shop-section"><div className="container">
      <div className="school-detail-layout">
        <div className="school-detail-main">
          <div className="school-subjects-intro">
            <p className="section-label">Programme brochure</p>
            <h2>Subjects &amp; pathways</h2>
            <p>Example subjects; combinations are not confirmed.</p>
          </div>
          <SubjectGroup title={item.commercial ? 'Science pathway' : 'Example subjects'} subjects={item.subjects} />
          {item.commercial && <SubjectGroup title="Commercial pathway" subjects={item.commercial} />}
          <button type="button" className="btn btn-outline" onClick={() => downloadSchoolDocument(item, campus, 'brochure')}>Download brochure</button>
          <section className="school-fees-section" aria-labelledby="school-fees-heading">
            <p className="section-label">Fees</p>
            <h2 id="school-fees-heading">Example monthly fee</h2>
            <p className="school-detail-price">R{item.price.toLocaleString('en-ZA')} <span>/ month</span></p>
            <p className="school-detail-note">Illustrative only. Registration, materials and other charges are not included.</p>
            <button type="button" className="btn btn-outline" onClick={() => downloadSchoolDocument(item, campus, 'fees')}>Download fees</button>
          </section>
        </div>
        <aside className="school-detail-actions" aria-label="Programme fees and actions">
          <p className="section-label">{item.name}</p>
          {item.availability === 'not-confirmed' && <p className="school-detail-note">Availability is not confirmed.</p>}
          <div className="school-detail-buttons">
            {item.availability === 'existing' ? <Link className="btn btn-primary" to={`/apply/high-school?grade=${encodeURIComponent(item.grade)}`}>Apply now</Link> : <Link className="btn btn-primary" to="/contact">Enquire</Link>}
            <button type="button" className="btn btn-outline" onClick={() => document.getElementById('school-fees-heading')?.scrollIntoView({ behavior: 'smooth' })}>View fees</button>
          </div>
          <Link className="school-detail-back" to={isRewrite ? '/school/rewrite' : '/programmes'}>← All {isRewrite ? 'rewrite options' : 'school grades'}</Link>
        </aside>
      </div>
    </div></section>
  </div>;
}
