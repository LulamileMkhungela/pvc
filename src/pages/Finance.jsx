import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSchool } from '../context/SchoolContext.jsx';
import '../styles/pages.css';

function Check() {
  return <span className="check-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg></span>;
}

const BUSINESS_FEES = [
  { course: 'Management Assistant (N4–N6)', duration: '18 months (3 levels)', registration: 'R1,500', monthly: 'R1,200', perLevel: 'R5,400', total: 'R16,200' },
  { course: 'Business Management (N4–N6)', duration: '18 months (3 levels)', registration: 'R1,500', monthly: 'R1,200', perLevel: 'R5,400', total: 'R16,200' },
  { course: 'Financial Management (N4–N6)', duration: '18 months (3 levels)', registration: 'R1,500', monthly: 'R1,300', perLevel: 'R5,850', total: 'R17,550' },
  { course: 'Human Resource Management (N4–N6)', duration: '18 months (3 levels)', registration: 'R1,500', monthly: 'R1,200', perLevel: 'R5,400', total: 'R16,200' },
  { course: 'Public Management (N4–N6)', duration: '18 months (3 levels)', registration: 'R1,500', monthly: 'R1,200', perLevel: 'R5,400', total: 'R16,200' },
  { course: 'Public Relations (N4–N6)', duration: '18 months (3 levels)', registration: 'R1,500', monthly: 'R1,200', perLevel: 'R5,400', total: 'R16,200' },
];

const ENGINEERING_FEES = [
  { course: 'Electrical Engineering (N4–N6)', duration: '9 months per level', registration: 'R1,800', monthly: 'R1,500', perLevel: 'R6,750', total: 'R20,250' },
  { course: 'Mechanical Engineering (N4–N6)', duration: '9 months per level', registration: 'R1,800', monthly: 'R1,500', perLevel: 'R6,750', total: 'R20,250' },
];

const HIGHSCHOOL_FEES = [
  { grade: 'Grade 8', registration: 'R1,500', monthly: 'R1,800', yearly: 'R19,500' },
  { grade: 'Grade 9', registration: 'R1,500', monthly: 'R1,800', yearly: 'R19,500' },
  { grade: 'Grade 10', registration: 'R1,500', monthly: 'R2,000', yearly: 'R21,500' },
  { grade: 'Grade 11', registration: 'R1,500', monthly: 'R2,000', yearly: 'R21,500' },
  { grade: 'Grade 12', registration: 'R1,800', monthly: 'R2,200', yearly: 'R23,800' },
];

export default function Finance() {
  const { campus, contact, brandName, isHighSchool, divisionLabel } = useSchool();
  const [tab, setTab] = useState(isHighSchool ? 'highschool' : 'college');

  const activeTab = isHighSchool ? 'highschool' : tab;

  return (
    <div className="finance-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><span className="current">Finance</span></div>
          <p className="section-label">Fees &amp; Finance · {campus.label} {divisionLabel}</p>
          <h1>Fees, payment plans &amp; funding.</h1>
          <p>Clear fee guides for {brandName} at the {campus.label} campus — plus Capitec education finance options (subject to approval).</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="cards-3" style={{ marginBottom: '32px' }}>
            <div className="feature-card">
              <p className="pill" style={{ marginBottom: '16px', display: 'inline-flex' }}>Application</p>
              <h3 style={{ marginBottom: '8px' }}>Application Fee</h3>
              <p style={{ fontFamily: 'var(--serif)', fontSize: '42px', color: 'var(--green-900)', lineHeight: 1, marginBottom: '12px' }}>R100</p>
              <p>Once-off, non-refundable application fee. Paid when you submit your application.</p>
            </div>
            <div className="feature-card">
              <p className="pill pill-gold" style={{ marginBottom: '16px', display: 'inline-flex' }}>Payment plan</p>
              <h3 style={{ marginBottom: '8px' }}>Monthly payments</h3>
              <p style={{ fontFamily: 'var(--serif)', fontSize: '32px', color: 'var(--green-900)', lineHeight: 1.1, marginBottom: '12px' }}>Monthly / per level</p>
              <p>Fees can be paid monthly, per semester/level, or upfront. Ask admissions for the plan that fits your budget.</p>
            </div>
            <div className="feature-card">
              <p className="pill" style={{ marginBottom: '16px', display: 'inline-flex' }}>Funding</p>
              <h3 style={{ marginBottom: '8px' }}>Capitec Education Finance</h3>
              <p style={{ fontFamily: 'var(--serif)', fontSize: '32px', color: 'var(--green-900)', lineHeight: 1.1, marginBottom: '12px' }}>Up to R500,000</p>
              <p>Up to 84 months to repay through our Capitec banking partner (subject to credit approval and terms).</p>
            </div>
          </div>

          <div className="notice notice-info" style={{ marginBottom: '24px' }}>
            <strong>Important:</strong> The fee tables below are an <strong>indicative guide</strong> for planning. Final fees, deposits and payment plans are confirmed by {brandName} admissions for the {campus.label} campus. {contact.phone ? <>Call <a href={`tel:${contact.phoneTel}`} style={{ fontWeight: 700, textDecoration: 'underline' }}>{contact.phone}</a>.</> : null} {contact.email ? <> Email <a href={`mailto:${contact.email}`} style={{ fontWeight: 700, textDecoration: 'underline' }}>{contact.email}</a>.</> : null}
          </div>
        </div>
      </section>

      {!isHighSchool && (
        <section className="shop-section-alt">
          <div className="container">
            <div className="shop-section-header">
              <div>
                <p className="section-label">College fees</p>
                <h2 className="section-heading">Course fee breakdown (guide).</h2>
                <p className="section-lead" style={{ marginTop: '10px' }}>Indicative fees per course — confirm official amounts with admissions.</p>
              </div>
              <div className="course-filter-tabs" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className={`filter-pill ${activeTab === 'college' ? 'active' : ''}`} onClick={() => setTab('college')}>College</button>
                <button type="button" className={`filter-pill ${activeTab === 'highschool' ? 'active' : ''}`} onClick={() => setTab('highschool')}>High School</button>
              </div>
            </div>

            {activeTab !== 'highschool' && (
              <>
                <div className="feature-card" style={{ padding: '24px', marginBottom: '24px', overflowX: 'auto' }}>
                  <h3 style={{ marginBottom: '6px' }}>Business Studies (N4–N6)</h3>
                  <p style={{ color: 'var(--ink-500)', marginBottom: '16px', fontSize: '14px' }}>Duration: 18 months (3 levels). Fees shown as a guide per level/month.</p>
                  <table className="fees-table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Duration</th>
                        <th>Registration</th>
                        <th>Monthly</th>
                        <th>Per level</th>
                        <th>Total (guide)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {BUSINESS_FEES.map(r => (
                        <tr key={r.course}>
                          <td><strong>{r.course}</strong></td>
                          <td>{r.duration}</td>
                          <td>{r.registration}</td>
                          <td>{r.monthly}</td>
                          <td>{r.perLevel}</td>
                          <td>{r.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="feature-card" style={{ padding: '24px', marginBottom: '24px', overflowX: 'auto' }}>
                  <h3 style={{ marginBottom: '6px' }}>Engineering Studies (N4–N6)</h3>
                  <p style={{ color: 'var(--ink-500)', marginBottom: '16px', fontSize: '14px' }}>Duration: per level (N4/N5/N6). Fees shown as a guide.</p>
                  <table className="fees-table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Duration</th>
                        <th>Registration</th>
                        <th>Monthly</th>
                        <th>Per level</th>
                        <th>Total (guide)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ENGINEERING_FEES.map(r => (
                        <tr key={r.course}>
                          <td><strong>{r.course}</strong></td>
                          <td>{r.duration}</td>
                          <td>{r.registration}</td>
                          <td>{r.monthly}</td>
                          <td>{r.perLevel}</td>
                          <td>{r.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="notice notice-info">
                  <strong>What’s included/excluded (guide):</strong> Registration is paid on acceptance. Monthly fees cover tuition. Books, stationery, uniform/PPE and exam/assessment fees may be extra depending on the course — confirm with admissions.
                </div>
              </>
            )}

            {activeTab === 'highschool' && (
              <div className="feature-card" style={{ padding: '24px', overflowX: 'auto' }}>
                <h3 style={{ marginBottom: '6px' }}>High School fees (Grades 8–12)</h3>
                <p style={{ color: 'var(--ink-500)', marginBottom: '16px', fontSize: '14px' }}>Indicative annual fee guide. Confirm official school fees with admissions.</p>
                <table className="fees-table">
                  <thead>
                    <tr>
                      <th>Grade</th>
                      <th>Registration</th>
                      <th>Monthly</th>
                      <th>Yearly (guide)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {HIGHSCHOOL_FEES.map(r => (
                      <tr key={r.grade}>
                        <td><strong>{r.grade}</strong></td>
                        <td>{r.registration}</td>
                        <td>{r.monthly}</td>
                        <td>{r.yearly}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {isHighSchool && (
        <section className="shop-section-alt">
          <div className="container">
            <div className="shop-section-header">
              <div>
                <p className="section-label">School fees</p>
                <h2 className="section-heading">High School fee breakdown (guide).</h2>
              </div>
            </div>
            <div className="feature-card" style={{ padding: '24px', overflowX: 'auto' }}>
              <table className="fees-table">
                <thead>
                  <tr>
                    <th>Grade</th>
                    <th>Registration</th>
                    <th>Monthly</th>
                    <th>Yearly (guide)</th>
                  </tr>
                </thead>
                <tbody>
                  {HIGHSCHOOL_FEES.map(r => (
                    <tr key={r.grade}>
                      <td><strong>{r.grade}</strong></td>
                      <td>{r.registration}</td>
                      <td>{r.monthly}</td>
                      <td>{r.yearly}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ fontSize: '13px', color: 'var(--ink-500)', marginTop: '14px' }}>Indicative guide. Confirm official school fees with admissions for the {campus.label} campus.</p>
            </div>
          </div>
        </section>
      )}

      <section className="shop-section">
        <div className="container">
          <div className="split" style={{ minHeight: 'auto', border: '1px solid var(--line)', borderRadius: '4px', overflow: 'hidden' }}>
            <div className="split-content">
              <p className="section-label">Payment options</p>
              <h2 className="section-heading" style={{ fontSize: 'clamp(1.6rem,3vw,2.25rem)' }}>Ways to pay.</h2>
              <ul className="check-list">
                <li><Check /> <span><strong>Campus payment</strong> — pay at the {campus.label} {divisionLabel.toLowerCase()} campus.</span></li>
                <li><Check /> <span><strong>EFT / Bank deposit</strong> — banking details are provided on your invoice/acceptance letter.</span></li>
                <li><Check /> <span><strong>Monthly plan</strong> — pay registration + monthly instalments (confirm plan with admissions).</span></li>
                <li><Check /> <span><strong>Per semester / per level</strong> — pay per N-level/semester where applicable.</span></li>
                <li><Check /> <span><strong>Capitec Education Finance</strong> — apply for funding (subject to approval).</span></li>
              </ul>
              <div className="split-actions">
                <Link to="/contact" className="btn btn-primary">Enquire About Fees</Link>
                <Link to="/apply" className="btn btn-outline">Apply Now</Link>
              </div>
            </div>
            <div className="split-content green">
              <p className="section-label light">Banking partner</p>
              <h2 className="section-heading" style={{ fontSize: 'clamp(1.6rem,3vw,2.25rem)' }}>Capitec Education Finance.</h2>
              <p className="section-lead">
                Plainview’s Capitec education finance partnership helps eligible students/families fund studies.
              </p>
              <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '4px', padding: '24px', marginTop: '8px' }}>
                <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.72)', marginBottom: '8px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Funding amount (subject to approval)</p>
                <p style={{ fontFamily: 'var(--serif)', fontSize: '28px', color: 'var(--gold-400)', marginBottom: '8px', lineHeight: 1.2 }}>Up to R500,000</p>
                <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.84)', lineHeight: '1.75', margin: 0 }}>Up to 84 months to repay. Terms, affordability and credit approval apply.</p>
              </div>
              <div className="split-actions">
                <Link to="/contact" className="btn btn-gold">Ask About Capitec Finance</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shop-section-alt">
        <div className="container">
          <div className="shop-section-header">
            <div>
              <p className="section-label">Capitec process</p>
              <h2 className="section-heading">How to apply for Capitec education finance.</h2>
            </div>
          </div>
          <div className="cards-2">
            <div className="feature-card" style={{ padding: '28px' }}>
              <h3 style={{ marginBottom: '14px' }}>Steps</h3>
              <ol style={{ margin: 0, paddingLeft: '18px', color: 'var(--ink-700)', lineHeight: 1.9, fontSize: '15px' }}>
                <li>Apply to {brandName} and get your acceptance/fee quote from admissions.</li>
                <li>Gather your documents (ID, proof of income, bank statements, proof of address, fee quote).</li>
                <li>Apply for Capitec Education Finance (online/app/branch as advised by Capitec).</li>
                <li>Capitec assesses affordability and credit (approval subject to Capitec terms).</li>
                <li>On approval, fees are paid according to the finance agreement.</li>
              </ol>
            </div>
            <div className="feature-card" style={{ padding: '28px' }}>
              <h3 style={{ marginBottom: '14px' }}>Criteria &amp; documents (guide)</h3>
              <ul className="check-list">
                <li><Check /> Valid South African ID or passport (applicant/guardian where applicable)</li>
                <li><Check /> Proof of income (latest payslips) / proof of employment</li>
                <li><Check /> 3 months bank statements (where required)</li>
                <li><Check /> Proof of residence</li>
                <li><Check /> Plainview acceptance/fee quote or invoice</li>
                <li><Check /> Capitec affordability and credit checks apply</li>
              </ul>
              <p className="form-hint" style={{ marginTop: '14px' }}>Course admission and loan approval are separate: Capitec assesses the borrower’s affordability and credit. A parent can apply on behalf of a student. Final requirements and approval are determined by Capitec.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <p className="section-label">Need a quote?</p>
            <h2 className="section-heading">Get the official fee schedule.</h2>
            <p className="section-lead">Contact admissions for the exact fees and payment plan for {brandName} at the {campus.label} campus.</p>
          </div>
          <div className="cta-actions">
            <Link to="/contact" className="btn btn-primary">Contact Admissions</Link>
            <Link to="/apply" className="btn btn-outline">Apply Now</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
