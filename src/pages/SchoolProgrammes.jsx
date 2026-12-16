import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import { schoolProgrammes, rewriteProgrammes } from '../utils/schoolProgrammes.js';
import { downloadSchoolDocument } from '../utils/schoolDownloads.js';
import { HIGH_SCHOOL_PHOTO, hideUnavailablePhoto } from '../utils/schoolPhotos.js';
import '../styles/pages.css';

function Availability({ item }) {
  if (item.availability === 'partial') return <p className="form-hint">Grades 8–9 are included in the existing high-school application. Grade 7 availability is not confirmed.</p>;
  if (item.availability === 'not-confirmed') return <p className="form-hint"><strong>Concept only:</strong> this offering is not confirmed as available at Plainview.</p>;
  return null;
}
function SchoolCard({ item }) {
  return <article className="feature-card school-programme-card">
    <div className="school-programme-img"><img src={HIGH_SCHOOL_PHOTO} alt="" loading="lazy" onError={hideUnavailablePhoto} /></div>
    <div className="school-programme-content">
      <p className="section-label">{item.phase}</p><h3>{item.name}</h3><p>{item.description}</p>
      <Availability item={item} />
      <p><strong>Example fee:</strong> R{item.price.toLocaleString('en-ZA')} / month</p>
      <Link className="btn btn-outline" to={`/school/programmes/${item.slug}`}>View details</Link>
    </div>
  </article>;
}
function SchoolIntro({ title, description, campus }) {
  return <section className="page-hero"><div className="container">
    <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><Link to="/programmes">Programmes</Link><span className="sep">/</span><span className="current">{title}</span></div>
    <p className="section-label">{campus.label} · School programmes</p><h1>{title}</h1><p>{description}</p>
  </div></section>;
}
function FeeNotice() { return <div className="notice notice-info" style={{ margin: '0 0 24px' }}><strong>Example information:</strong> Fees and subject combinations are illustrative placeholders, not official fees or confirmed offerings. Additional grades and rewrite options are concepts, not confirmed Plainview programmes.</div>; }
export function SchoolProgrammeList({ rewrite = false }) {
  const { campus, isHighSchool } = useSchool();
  const items = rewrite ? rewriteProgrammes : schoolProgrammes;
  if (!campus.hasHighSchool || !isHighSchool) return <section className="shop-section"><div className="container"><h1>School programmes</h1><p>Switch to an available High School campus to view school programmes.</p></div></section>;
  return <div><SchoolIntro campus={campus} title={rewrite ? 'Matric rewrite & upgrade' : 'Full-time school'} description={rewrite ? 'Explore example matric rewrite and adult learning pathways.' : 'Explore school phases and grade-by-grade details.'} />
    <section className="shop-section"><div className="container"><FeeNotice />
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
  const { campus, isHighSchool, contact } = useSchool();
  const item = [...schoolProgrammes, ...rewriteProgrammes].find(p => p.slug === slug);
  if (!campus.hasHighSchool || !isHighSchool) return <section className="shop-section"><div className="container"><h1>School programmes</h1><p>Switch to an available High School campus to view school programmes.</p></div></section>;
  if (!item) return <section className="shop-section"><div className="container"><h1>Programme not found</h1><Link to="/programmes">View school programmes</Link></div></section>;
  const isRewrite = item.phase === 'Rewrite / upgrade';
  return <div><SchoolIntro campus={campus} title={item.name} description={item.description} />
    <section className="shop-section"><div className="container"><FeeNotice /><Availability item={item} />
      <div className="school-detail-layout">
        <div className="school-detail-main">
          <div className="school-subjects-intro">
            <p className="section-label">What you could study</p>
            <h2>Subjects &amp; pathways</h2>
            <p>Explore the example subjects below. Subject combinations and availability have not been confirmed.</p>
          </div>
          <SubjectGroup title={item.commercial ? 'Science pathway' : 'Example subjects'} subjects={item.subjects} />
          {item.commercial && <SubjectGroup title="Commercial pathway" subjects={item.commercial} />}
        </div>
        <aside className="school-detail-actions" aria-label="Programme fees and actions">
          <p className="section-label">Example monthly fee</p>
          <p className="school-detail-price">R{item.price.toLocaleString('en-ZA')} <span>/ month</span></p>
          <p className="school-detail-note">Illustrative only; not an official quote or payment instruction.</p>
          <div className="school-detail-buttons">
            {item.availability === 'existing' && <Link className="btn btn-primary" to={`/apply/high-school?grade=${encodeURIComponent(item.grade)}`}>Apply for {item.name}</Link>}
            {item.availability === 'partial' && <><Link className="btn btn-primary" to="/apply/high-school?grade=Grade%208">Apply for Grade 8</Link><Link className="btn btn-outline" to="/apply/high-school?grade=Grade%209">Apply for Grade 9</Link></>}
            {item.availability === 'not-confirmed' && <><a className="btn btn-primary" href={`${contact.whatsappLink}?text=${encodeURIComponent(`Hello, I would like to enquire about applying for ${item.name}.`)}`} target="_blank" rel="noreferrer">Enquire about applying</a><p className="school-detail-note">Applications are not available for this unconfirmed option.</p></>}
            <button type="button" className="btn btn-outline" onClick={() => downloadSchoolDocument(item, campus, 'brochure')}>Download brochure</button>
            <button type="button" className="btn btn-outline" onClick={() => downloadSchoolDocument(item, campus, 'fees')}>Download school fees</button>
          </div>
          <p className="school-detail-note">Downloads are printable HTML documents with example information.</p>
          <Link className="school-detail-back" to={isRewrite ? '/school/rewrite' : '/programmes'}>← All {isRewrite ? 'rewrite options' : 'school grades'}</Link>
        </aside>
      </div>
    </div></section>
  </div>;
}
