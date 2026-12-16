import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { post } from '../utils/api.js';
import { useSchool } from '../context/SchoolContext.jsx';
import DocUpload from '../components/DocUpload.jsx';
import { saIdDobMatches } from '../utils/identity.js';
import '../styles/pages.css';

function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()); }
function cleanPhone(v) { return String(v || '').replace(/[\s()-]/g, ''); }
function isValidPhone(v) { const p = cleanPhone(v); return /^(\+27|0)\d{9}$/.test(p) || /^\+?\d{7,15}$/.test(p); }
function isValidSAID(v) {
  const id = String(v || '').replace(/\s+/g, '');
  if (!/^\d{13}$/.test(id)) return false;
  let sum = 0; for (let i = 0; i < 13; i++) { let d = Number(id[i]); if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; } sum += d; }
  return sum % 10 === 0;
}
function isValidIdOrPassport(v) { const s = String(v || '').trim(); if (/^\d{13}$/.test(s)) return isValidSAID(s); return s.length >= 5; }

const initial = {
  applicationType: 'highschool',
  gradeApplyingFor: '',
  learnerSurname: '', learnerFirstName: '', learnerIdNumber: '', learnerDob: '', learnerGender: '',
  previousSchool: '', previousGrade: '',
  guardianSurname: '', guardianFirstName: '', guardianRelationship: '', guardianIdNumber: '',
  guardianEmail: '', guardianPhone: '', guardianAltPhone: '',
  address: '', city: '', province: '',
  medicalConditions: '', declaration: false,
};

export default function HighSchoolApply() {
  const { campus, contact, division, setDivision } = useSchool();
  const { search } = useLocation();
  const [form, setForm] = useState(() => {
    const grade = new URLSearchParams(search).get('grade');
    return { ...initial, gradeApplyingFor: ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].includes(grade) ? grade : '' };
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [result, setResult] = useState(null);
  const [docs, setDocs] = useState({ learnerId: null, report: null, guardianId: null, residence: null, payment: null });

  // High school is only for Mthatha; if user somehow is on college-only context, keep form usable.
  const schoolContact = campus.highschool || contact;
  const campusLabel = campus.label;

  function set(field, value) { setForm(p => ({ ...p, [field]: value })); setFieldErrors(p => { const n={...p}; delete n[field]; return n; }); }
  function setDoc(key, value) { setDocs(p => ({ ...p, [key]: value })); }

  const learnerName = `${form.learnerFirstName} ${form.learnerSurname}`.trim();
  const guardianName = `${form.guardianFirstName} ${form.guardianSurname}`.trim();
  const paymentReference = learnerName || guardianName || 'Plainview High School application';

  function isValidPersonName(v) {
    const s = String(v || '').trim();
    if (s.length < 2 || s.length > 60) return false;
    if ((s.match(/[A-Za-zÀ-ÿ]/g) || []).length < 2) return false;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return false;
    return /^[A-Za-zÀ-ÿ' .-]+$/.test(s);
  }

  function validate() {
    const e = {};
    if (!form.gradeApplyingFor) e.gradeApplyingFor = 'Select a grade.';
    if (!form.learnerSurname.trim()) e.learnerSurname = 'Learner surname is required.';
    else if (!isValidPersonName(form.learnerSurname)) e.learnerSurname = 'Enter a valid surname (letters only).';
    if (!form.learnerFirstName.trim()) e.learnerFirstName = 'Learner first name is required.';
    else if (!isValidPersonName(form.learnerFirstName)) e.learnerFirstName = 'Enter a valid first name (letters only).';
    if (!form.learnerIdNumber.trim()) e.learnerIdNumber = 'Learner ID/birth certificate number is required.';
    else if (!isValidIdOrPassport(form.learnerIdNumber)) e.learnerIdNumber = 'Enter a valid SA ID number or birth certificate/passport number.';
    if (form.learnerDob) {
      const dob = new Date(form.learnerDob);
      const now = new Date();
      const age = (now - dob) / (365.25 * 24 * 3600 * 1000);
      if (Number.isNaN(dob.getTime()) || dob > now) e.learnerDob = 'Enter a valid date of birth.';
      else if (age < 10 || age > 20) e.learnerDob = 'Please check the learner date of birth.';
    }
    if (form.learnerDob && !e.learnerDob && !saIdDobMatches(form.learnerIdNumber, form.learnerDob)) e.learnerDob = 'Date of birth does not match the first six digits of the SA ID number. Please check both.';
    if (!form.guardianSurname.trim()) e.guardianSurname = 'Parent/guardian surname is required.';
    else if (!isValidPersonName(form.guardianSurname)) e.guardianSurname = 'Enter a valid surname (letters only).';
    if (!form.guardianFirstName.trim()) e.guardianFirstName = 'Parent/guardian first name is required.';
    else if (!isValidPersonName(form.guardianFirstName)) e.guardianFirstName = 'Enter a valid first name (letters only).';
    if (!form.guardianPhone.trim()) e.guardianPhone = 'Phone number is required.';
    else if (!isValidPhone(form.guardianPhone)) e.guardianPhone = 'Enter a valid phone number.';
    if (!form.guardianEmail.trim()) e.guardianEmail = 'Email address is required.';
    else if (!isValidEmail(form.guardianEmail)) e.guardianEmail = 'Enter a valid email address.';
    if (form.guardianIdNumber && !isValidIdOrPassport(form.guardianIdNumber)) e.guardianIdNumber = 'Enter a valid ID/passport number.';
    if (!form.declaration) e.declaration = 'Please confirm the declaration.';

    if (!docs.learnerId || docs.learnerId.verdict !== 'pass') e.learnerId = 'A verified learner ID/birth certificate is required.';
    if (!docs.report || docs.report.verdict !== 'pass') e.report = 'A verified latest school report is required.';
    if (!docs.guardianId || docs.guardianId.verdict !== 'pass') e.guardianId = 'A verified parent/guardian ID is required.';
    if (!docs.residence || docs.residence.verdict !== 'pass') e.residence = 'A verified proof of residence is required.';
    if (!docs.payment || docs.payment.verdict !== 'pass') e.payment = 'A verified proof of R100 application fee payment is required.';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const eMap = validate();
    setFieldErrors(eMap);
    if (Object.keys(eMap).length > 0) {
      setError('Please fix the highlighted fields and make sure all required documents are verified.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await post('/api/applications', {
        ...form,
        campus: campus.id,
        learnerName,
        guardianName,
        email: form.guardianEmail,
        phone: form.guardianPhone,
        documents: {
          learnerId: { name: docs.learnerId?.name, verdict: docs.learnerId?.verdict },
          report: { name: docs.report?.name, verdict: docs.report?.verdict },
          guardianId: { name: docs.guardianId?.name, verdict: docs.guardianId?.verdict },
          proofOfResidence: { name: docs.residence?.name, verdict: docs.residence?.verdict },
          proofOfPayment: { name: docs.payment?.name, verdict: docs.payment?.verdict },
        },
      });
      setResult(res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Could not submit application.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }

  if (!campus.hasHighSchool) {
    return (
      <div className="container" style={{ padding: '80px 0' }}>
        <div className="cart-empty">
          <h2>Plainview High School is not available at the {campus.label} campus</h2>
          <p>High School applications are available at our Mthatha campus. Please switch to the Mthatha campus to apply for High School.</p>
          <Link to="/apply" className="btn btn-primary">Back to applications</Link>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="apply-success-page">
        <section className="page-hero">
          <div className="container">
            <p className="section-label">High School Application</p>
            <h1>Application details saved.</h1>
            <p>Contact admissions with your reference to confirm your application.</p>
          </div>
        </section>
        <section className="shop-section">
          <div className="container" style={{ maxWidth: '860px' }}>
            <div className="order-card">
              <h2>What happens next</h2>
              <div className="order-next-steps" style={{ marginTop: 0 }}>
                <div className="order-next-step"><span className="step-num">1</span><span><strong>Reference:</strong> {result.ref}. Keep this for your records.</span></div>
                <div className="order-next-step"><span className="step-num">2</span><span>Contact admissions with your reference to confirm receipt and next steps.</span></div>
                <div className="order-next-step"><span className="step-num">3</span><span>Documents are checked temporarily and are not sent to admissions. Contact admissions for a secure way to submit them.</span></div>
              </div>
              <div className="notice notice-info" style={{ marginTop: '20px' }}>
                <strong>Campus:</strong> {campusLabel}. <strong>Grade:</strong> {form.gradeApplyingFor}.
              </div>
              <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Link to="/" className="btn btn-primary">Back to Home</Link>
                <Link to="/shop" className="btn btn-outline">Shop Uniforms</Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="highschool-apply-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><Link to="/apply">Apply</Link><span className="sep">/</span><span className="current">High School Application</span></div>
          <p className="section-label">High School Applications 2027</p>
          <h1>High School Application</h1>
          <p>Apply for Grades 8–12 at Plainview High School ({campusLabel}). Upload your documents and we’ll check them automatically.</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="apply-layout">
            <form className="apply-form-wrap" onSubmit={handleSubmit} noValidate>
              <h2>Application form</h2>
              <p className="form-lead">Fields marked with <span style={{ color: 'var(--clay-500)' }}>*</span> are required. Documents are checked automatically but are not sent to admissions. Contact admissions for a secure way to submit them.</p>
              {error && <div className="notice notice-error" style={{ marginBottom: '20px' }}>{error}</div>}

              <h3 className="form-section-title">Learner details</h3>
              <div className="field">
                <label className="field-label" htmlFor="grade">Grade applying for <span className="req">*</span></label>
                <select id="grade" value={form.gradeApplyingFor} onChange={e=>set('gradeApplyingFor', e.target.value)} required>
                  <option value="">Select grade</option>
                  <option>Grade 8</option><option>Grade 9</option><option>Grade 10</option><option>Grade 11</option><option>Grade 12</option>
                </select>
                {fieldErrors.gradeApplyingFor && <p className="field-error">{fieldErrors.gradeApplyingFor}</p>}
              </div>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="lsurname">Learner surname <span className="req">*</span></label><input id="lsurname" value={form.learnerSurname} onChange={e=>set('learnerSurname',e.target.value)} required />{fieldErrors.learnerSurname && <p className="field-error">{fieldErrors.learnerSurname}</p>}</div>
                <div className="field"><label className="field-label" htmlFor="lfirst">Learner first name(s) <span className="req">*</span></label><input id="lfirst" value={form.learnerFirstName} onChange={e=>set('learnerFirstName',e.target.value)} required />{fieldErrors.learnerFirstName && <p className="field-error">{fieldErrors.learnerFirstName}</p>}</div>
              </div>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="lid">Learner ID / birth certificate no. <span className="req">*</span></label><input id="lid" value={form.learnerIdNumber} onChange={e=>set('learnerIdNumber',e.target.value)} required />{fieldErrors.learnerIdNumber && <p className="field-error">{fieldErrors.learnerIdNumber}</p>}</div>
                <div className="field"><label className="field-label" htmlFor="ldob">Date of birth</label><input id="ldob" type="date" value={form.learnerDob} onChange={e=>set('learnerDob',e.target.value)} />{fieldErrors.learnerDob && <p className="field-error">{fieldErrors.learnerDob}</p>}</div>
              </div>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="prevSchool">Previous school</label><input id="prevSchool" value={form.previousSchool} onChange={e=>set('previousSchool',e.target.value)} /></div>
                <div className="field"><label className="field-label" htmlFor="prevGrade">Last grade passed</label><input id="prevGrade" value={form.previousGrade} onChange={e=>set('previousGrade',e.target.value)} placeholder="e.g. Grade 7" /></div>
              </div>

              <h3 className="form-section-title">Parent / guardian details</h3>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="gsurname">Surname <span className="req">*</span></label><input id="gsurname" value={form.guardianSurname} onChange={e=>set('guardianSurname',e.target.value)} required />{fieldErrors.guardianSurname && <p className="field-error">{fieldErrors.guardianSurname}</p>}</div>
                <div className="field"><label className="field-label" htmlFor="gfirst">First name(s) <span className="req">*</span></label><input id="gfirst" value={form.guardianFirstName} onChange={e=>set('guardianFirstName',e.target.value)} required />{fieldErrors.guardianFirstName && <p className="field-error">{fieldErrors.guardianFirstName}</p>}</div>
              </div>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="gphone">Phone number <span className="req">*</span></label><input id="gphone" type="tel" value={form.guardianPhone} onChange={e=>set('guardianPhone',e.target.value)} required />{fieldErrors.guardianPhone && <p className="field-error">{fieldErrors.guardianPhone}</p>}</div>
                <div className="field"><label className="field-label" htmlFor="gemail">Email address <span className="req">*</span></label><input id="gemail" type="email" value={form.guardianEmail} onChange={e=>set('guardianEmail',e.target.value)} required />{fieldErrors.guardianEmail && <p className="field-error">{fieldErrors.guardianEmail}</p>}</div>
              </div>

              <h3 className="form-section-title">Supporting documents</h3>
              <div className="notice notice-info" style={{ marginBottom: '16px' }}>
                Upload clear PDFs or images. We automatically check for key details. The <strong>R100 application fee</strong> proof of payment must clearly show the amount, date and reference/name.
              </div>

              <DocUpload label="Learner ID / Birth certificate" required docType="id" hint="Learner ID, birth certificate, or passport." fields={{ fullName: learnerName, idNumber: form.learnerIdNumber }} value={docs.learnerId} onChange={(v)=>setDoc('learnerId',v)} />
              {fieldErrors.learnerId && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.learnerId}</p>}

              <DocUpload label="Latest school report" required docType="results" hint="Latest school report or results." fields={{ fullName: learnerName }} value={docs.report} onChange={(v)=>setDoc('report',v)} />
              {fieldErrors.report && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.report}</p>}

              <DocUpload label="Parent / guardian ID" required docType="id" hint="Parent/guardian ID or passport." fields={{ fullName: guardianName, idNumber: form.guardianIdNumber }} value={docs.guardianId} onChange={(v)=>setDoc('guardianId',v)} />
              {fieldErrors.guardianId && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.guardianId}</p>}

              <DocUpload label="Proof of residence" required docType="proof_of_residence" hint="Recent document showing address." fields={{ fullName: guardianName || learnerName }} value={docs.residence} onChange={(v)=>setDoc('residence',v)} />
              {fieldErrors.residence && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.residence}</p>}

              <DocUpload label="Proof of payment (R100 application fee)" required docType="proof_of_payment" hint={`Must show R100.00, a valid date, and the learner/guardian name or reference (${paymentReference}).`} fields={{ fullName: learnerName || guardianName, reference: paymentReference, amount: 100 }} value={docs.payment} onChange={(v)=>setDoc('payment',v)} />
              {fieldErrors.payment && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.payment}</p>}

              <h3 className="form-section-title">Declaration</h3>
              <label style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '14px', lineHeight: '1.7', color: 'var(--ink-700)', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.declaration} onChange={e=>set('declaration', e.target.checked)} style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: 'var(--green-900)', flexShrink: 0 }} />
                <span>I confirm that the information provided is true and correct, and that the uploaded documents are genuine. <span style={{ color: 'var(--clay-500)' }}>*</span></span>
              </label>
              {fieldErrors.declaration && <p className="field-error">{fieldErrors.declaration}</p>}

              <div style={{ marginTop: '28px' }}>
                <button type="submit" className="btn btn-primary" disabled={submitting} style={{ minWidth: '220px' }}>
                  {submitting ? 'Submitting application...' : 'Submit Application'}
                </button>
              </div>
            </form>

            <aside className="apply-side">
              <div className="apply-side-card">
                <h3>Before you submit</h3>
                <ul>
                  <li>Make sure the learner name matches the uploaded documents.</li>
                  <li>Proof of payment must show <strong>R100.00</strong>, a date, and a reference/name.</li>
                  <li>All required documents must pass verification before submission.</li>
                </ul>
              </div>
              <div className="apply-side-card">
                <h3>Admissions contact</h3>
                <p style={{ fontSize: '14px', color: 'var(--ink-700)', lineHeight: '1.75', marginBottom: '10px' }}>{campusLabel} campus</p>
                {schoolContact.phone && <p><a href={`tel:${schoolContact.phoneTel}`} style={{ color: 'var(--green-900)', fontWeight: 600 }}>{schoolContact.phone}</a></p>}
                {schoolContact.whatsapp && <p><a href={schoolContact.whatsappLink} target="_blank" rel="noreferrer" style={{ color: 'var(--green-900)', fontWeight: 600 }}>WhatsApp {schoolContact.whatsapp}</a></p>}
                {schoolContact.email && <p><a href={`mailto:${schoolContact.email}`} style={{ color: 'var(--green-900)', fontWeight: 600 }}>{schoolContact.email}</a></p>}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
