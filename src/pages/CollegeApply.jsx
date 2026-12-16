import AdmissionGuidance from '../components/AdmissionGuidance.jsx';
import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { programmeCourses, selectionFromSearch } from '../utils/programmeSelection.js';
import { post } from '../utils/api.js';
import { useSchool, campusList } from '../context/SchoolContext.jsx';
import DocUpload from '../components/DocUpload.jsx';
import { saIdDobMatches } from '../utils/identity.js';
import '../styles/pages.css';

function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()); }
function cleanPhone(v) { return String(v || '').replace(/[\s()-]/g, ''); }
function isValidPhone(v) { const p = cleanPhone(v); return /^(\+27|0)\d{9}$/.test(p) || /^\+?\d{7,15}$/.test(p); }
function isValidSAID(v) {
  const id = String(v || '').replace(/\s+/g, '');
  if (!/^\d{13}$/.test(id)) return false;
  // Luhn checksum
  let sum = 0;
  for (let i = 0; i < 13; i++) {
    let d = Number(id[i]);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
}
function isValidIdOrPassport(v) {
  const s = String(v || '').trim();
  if (/^\d{13}$/.test(s)) return isValidSAID(s);
  return s.length >= 5; // passport/other
}

const initial = (campusId) => ({
  applicationType: 'college',
  surname: '', firstName: '', idNumber: '', dateOfBirth: '', gender: '', nationality: 'South African',
  homeLanguage: '',
  email: '', phone: '', altPhone: '', address: '', city: '', province: '', postalCode: '',
  nextOfKinName: '', nextOfKinPhone: '', nextOfKinRelationship: '',
  programmeCategory: '', course: '', level: '', campus: campusId || '', studyMode: 'Full-time',
  highestGrade: '', yearCompleted: '',
  disability: 'No', disabilityDetails: '',
  declaration: false,
});

export default function CollegeApply() {
  const { campusId, campus, brandName, contact, division } = useSchool();
  const { search } = useLocation();
  const [form, setForm] = useState(() => ({ ...initial(campusId), ...selectionFromSearch(search) }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [result, setResult] = useState(null);
  const [docs, setDocs] = useState({ idDoc: null, resultsDoc: null, residenceDoc: null, paymentDoc: null });

  function set(field, value) {
    setForm(p => ({ ...p, [field]: value }));
    setFieldErrors(p => { const n = { ...p }; delete n[field]; return n; });
  }
  function setDoc(key, value) { setDocs(p => ({ ...p, [key]: value })); }

  const courseOptions = useMemo(() => {
    return programmeCourses[form.programmeCategory] || [];
  }, [form.programmeCategory]);

  const fullName = `${form.firstName} ${form.surname}`.trim();
  const paymentReference = fullName || 'Plainview application';

  function isValidPersonName(v) {
    const s = String(v || '').trim();
    if (s.length < 2 || s.length > 60) return false;
    if ((s.match(/[A-Za-zÀ-ÿ]/g) || []).length < 2) return false;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return false;
    return /^[A-Za-zÀ-ÿ' .-]+$/.test(s);
  }

  function validate() {
    const e = {};
    if (!form.surname.trim()) e.surname = 'Surname is required.';
    else if (!isValidPersonName(form.surname)) e.surname = 'Enter a valid surname (letters only).';
    if (!form.firstName.trim()) e.firstName = 'First name is required.';
    else if (!isValidPersonName(form.firstName)) e.firstName = 'Enter a valid first name (letters only).';
    if (!form.idNumber.trim()) e.idNumber = 'ID/passport number is required.';
    else if (!isValidIdOrPassport(form.idNumber)) e.idNumber = 'Enter a valid 13-digit South African ID number or passport number.';
    if (form.dateOfBirth) {
      const dob = new Date(form.dateOfBirth);
      const now = new Date();
      if (Number.isNaN(dob.getTime()) || dob > now) e.dateOfBirth = 'Enter a valid date of birth.';
      else {
        const age = (now - dob) / (365.25 * 24 * 3600 * 1000);
        if (age < 14) e.dateOfBirth = 'Applicant must be at least 14 years old.';
        if (age > 100) e.dateOfBirth = 'Please check the date of birth.';
      }
    }
    if (form.dateOfBirth && !e.dateOfBirth && !saIdDobMatches(form.idNumber, form.dateOfBirth)) e.dateOfBirth = 'Date of birth does not match the first six digits of the SA ID number. Please check both.';
    if (!form.email.trim()) e.email = 'Email address is required.';
    else if (!isValidEmail(form.email)) e.email = 'Enter a valid email address.';
    if (!form.phone.trim()) e.phone = 'Phone number is required.';
    else if (!isValidPhone(form.phone)) e.phone = 'Enter a valid phone number (e.g. 079 123 4567).';
    if (form.altPhone && !isValidPhone(form.altPhone)) e.altPhone = 'Enter a valid alternative phone number.';
    if (form.nextOfKinPhone && !isValidPhone(form.nextOfKinPhone)) e.nextOfKinPhone = 'Enter a valid next-of-kin phone number.';
    if (!form.programmeCategory) e.programmeCategory = 'Select a programme area.';
    if (!form.course) e.course = 'Select a course.';
    if (!form.level) e.level = 'Select a level.';
    if (!form.campus) e.campus = 'Select a campus.';
    if (!form.declaration) e.declaration = 'Please confirm the declaration.';

    // docs
    if (!docs.idDoc || docs.idDoc.verdict !== 'pass') e.idDoc = 'A verified ID/birth certificate is required.';
    if (!docs.resultsDoc || docs.resultsDoc.verdict !== 'pass') e.resultsDoc = 'Verified latest results/certificate are required.';
    if (!docs.residenceDoc || docs.residenceDoc.verdict !== 'pass') e.residenceDoc = 'A verified proof of residence is required.';
    if (!docs.paymentDoc || docs.paymentDoc.verdict !== 'pass') e.paymentDoc = 'A verified proof of R100 application fee payment is required.';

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
        campus: form.campus,
        fullName,
        documents: {
          id: { name: docs.idDoc?.name, verdict: docs.idDoc?.verdict },
          results: { name: docs.resultsDoc?.name, verdict: docs.resultsDoc?.verdict },
          proofOfResidence: { name: docs.residenceDoc?.name, verdict: docs.residenceDoc?.verdict },
          proofOfPayment: { name: docs.paymentDoc?.name, verdict: docs.paymentDoc?.verdict },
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

  if (result) {
    return (
      <div className="apply-success-page">
        <section className="page-hero">
          <div className="container">
            <p className="section-label">College Application</p>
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
                <strong>Selected campus:</strong> {(campusList.find(c=>c.id===form.campus)||campus).label}. <strong>Course:</strong> {form.course}.
              </div>
              <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Link to="/" className="btn btn-primary">Back to Home</Link>
                <Link to="/shop" className="btn btn-outline">Visit the Shop</Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const selectedCampus = campusList.find(c => c.id === form.campus) || campus;
  const campusContact = selectedCampus.college || selectedCampus.highschool || contact;

  return (
    <div className="college-apply-page">
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span className="sep">/</span><Link to="/apply">Apply</Link><span className="sep">/</span><span className="current">College Application</span></div>
          <p className="section-label">College Applications 2027</p>
          <h1>College Application</h1>
          <p>Complete the form below. Upload your documents and we’ll check them automatically before you submit.</p>
        </div>
      </section>

      <section className="shop-section">
        <div className="container">
          <div className="apply-layout">
            <form className="apply-form-wrap" onSubmit={handleSubmit} noValidate>
              <h2>Application form</h2>
              <p className="form-lead">Fields marked with <span style={{ color: 'var(--clay-500)' }}>*</span> are required. Documents are checked automatically for key details but are not sent to admissions. Contact admissions for a secure way to submit them.</p>

              {error && <div className="notice notice-error" style={{ marginBottom: '20px' }}>{error}</div>}

              <h3 className="form-section-title">Personal details</h3>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="surname">Surname <span className="req">*</span></label><input id="surname" value={form.surname} onChange={e=>set('surname',e.target.value)} required />{fieldErrors.surname && <p className="field-error">{fieldErrors.surname}</p>}</div>
                <div className="field"><label className="field-label" htmlFor="firstName">First name(s) <span className="req">*</span></label><input id="firstName" value={form.firstName} onChange={e=>set('firstName',e.target.value)} required />{fieldErrors.firstName && <p className="field-error">{fieldErrors.firstName}</p>}</div>
              </div>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="idNumber">ID / Passport number <span className="req">*</span></label><input id="idNumber" value={form.idNumber} onChange={e=>set('idNumber',e.target.value)} required />{fieldErrors.idNumber && <p className="field-error">{fieldErrors.idNumber}</p>}</div>
                <div className="field"><label className="field-label" htmlFor="dob">Date of birth</label><input id="dob" type="date" value={form.dateOfBirth} onChange={e=>set('dateOfBirth',e.target.value)} />{fieldErrors.dateOfBirth && <p className="field-error">{fieldErrors.dateOfBirth}</p>}</div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label className="field-label" htmlFor="gender">Gender</label>
                  <select id="gender" value={form.gender} onChange={e=>set('gender',e.target.value)}>
                    <option value="">Select</option><option>Female</option><option>Male</option><option>Prefer not to say</option>
                  </select>
                </div>
                <div className="field"><label className="field-label" htmlFor="nationality">Nationality</label><input id="nationality" value={form.nationality} onChange={e=>set('nationality',e.target.value)} /></div>
              </div>

              <h3 className="form-section-title">Contact details</h3>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="email">Email address <span className="req">*</span></label><input id="email" type="email" value={form.email} onChange={e=>set('email',e.target.value)} required />{fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}</div>
                <div className="field"><label className="field-label" htmlFor="phone">Cellphone number <span className="req">*</span></label><input id="phone" type="tel" value={form.phone} onChange={e=>set('phone',e.target.value)} required />{fieldErrors.phone && <p className="field-error">{fieldErrors.phone}</p>}</div>
              </div>
              <div className="field-row">
                <div className="field"><label className="field-label" htmlFor="city">City / Town</label><input id="city" value={form.city} onChange={e=>set('city',e.target.value)} /></div>
                <div className="field">
                  <label className="field-label" htmlFor="province">Province</label>
                  <select id="province" value={form.province} onChange={e=>set('province',e.target.value)}>
                    <option value="">Select province</option>
                    <option>Eastern Cape</option><option>Free State</option><option>Gauteng</option><option>KwaZulu-Natal</option><option>Limpopo</option><option>Mpumalanga</option><option>Northern Cape</option><option>North West</option><option>Western Cape</option>
                  </select>
                </div>
              </div>

              <h3 className="form-section-title">Programme selection</h3>
              <div className="field-row">
                <div className="field">
                  <label className="field-label" htmlFor="progCat">Programme area <span className="req">*</span></label>
                  <select id="progCat" value={form.programmeCategory} onChange={e=>{ set('programmeCategory', e.target.value); set('course',''); set('level',''); }} required>
                    <option value="">Select programme area</option>
                    <option>Business Studies</option>
                    <option>Engineering Studies</option>
                    <option>IT / Online</option>
                  </select>
                  {fieldErrors.programmeCategory && <p className="field-error">{fieldErrors.programmeCategory}</p>}
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="course">Course <span className="req">*</span></label>
                  <select id="course" value={form.course} onChange={e=>set('course',e.target.value)} required disabled={!form.programmeCategory}>
                    <option value="">{form.programmeCategory ? 'Select course' : 'Select programme area first'}</option>
                    {courseOptions.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {fieldErrors.course && <p className="field-error">{fieldErrors.course}</p>}
                </div>
              </div>
              {form.course && <AdmissionGuidance course={form.course} />}
              <div className="field-row">
                <div className="field">
                  <label className="field-label" htmlFor="level">Level <span className="req">*</span></label>
                  <select id="level" value={form.level} onChange={e=>set('level',e.target.value)} required>
                    <option value="">Select level</option>
                    {form.programmeCategory === 'IT / Online' ? <option>Certificate / Short programme</option> : <><option>N4</option><option>N5</option><option>N6</option><option>N4–N6 (Full programme)</option></>}
                  </select>
                  {fieldErrors.level && <p className="field-error">{fieldErrors.level}</p>}
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="campus">Preferred campus <span className="req">*</span></label>
                  <select id="campus" value={form.campus} onChange={e=>set('campus',e.target.value)} required>
                    <option value="">Select campus</option>
                    {campusList.filter(c => c.hasCollege).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                    <option value="online">Online</option>
                  </select>
                  {fieldErrors.campus && <p className="field-error">{fieldErrors.campus}</p>}
                </div>
              </div>

              <h3 className="form-section-title">Supporting documents</h3>
              <div className="notice notice-info" style={{ marginBottom: '16px' }}>
                Upload clear PDFs or images. We automatically check the document for key details (name, ID number, payment amount/reference/date). The <strong>R100 application fee</strong> proof of payment must clearly show the amount and payment details.
              </div>

              <DocUpload
                label="Certified ID / Passport"
                required
                docType="id"
                hint="Certified copy of your ID or passport. The ID number must match what you entered."
                fields={{ fullName, idNumber: form.idNumber }}
                value={docs.idDoc}
                onChange={(v) => setDoc('idDoc', v)}
              />
              {fieldErrors.idDoc && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.idDoc}</p>}

              <DocUpload
                label="Latest results / Matric certificate"
                required
                docType="results"
                hint="Latest school results, matric certificate, or relevant qualification."
                fields={{ fullName, idNumber: form.idNumber }}
                value={docs.resultsDoc}
                onChange={(v) => setDoc('resultsDoc', v)}
              />
              {fieldErrors.resultsDoc && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.resultsDoc}</p>}

              <DocUpload
                label="Proof of residence"
                required
                docType="proof_of_residence"
                hint="A recent document showing your address (municipal/utility/account statement or similar)."
                fields={{ fullName }}
                value={docs.residenceDoc}
                onChange={(v) => setDoc('residenceDoc', v)}
              />
              {fieldErrors.residenceDoc && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.residenceDoc}</p>}

              <DocUpload
                label="Proof of payment (R100 application fee)"
                required
                docType="proof_of_payment"
                hint={`Upload your proof of payment. It must show R100.00, a valid date, and your name/reference (${paymentReference}).`}
                fields={{ fullName, reference: paymentReference, amount: 100 }}
                value={docs.paymentDoc}
                onChange={(v) => setDoc('paymentDoc', v)}
              />
              {fieldErrors.paymentDoc && <p className="field-error" style={{ marginTop: '-6px', marginBottom: '10px' }}>{fieldErrors.paymentDoc}</p>}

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
                  <li>Use your correct name and ID number (they must match your documents).</li>
                  <li>Upload a clear proof of payment showing <strong>R100.00</strong>.</li>
                  <li>Make sure your proof of payment shows your name or reference.</li>
                  <li>All required documents must pass verification before submission.</li>
                </ul>
              </div>
              <div className="apply-side-card">
                <h3>Need help?</h3>
                <p style={{ fontSize: '14px', color: 'var(--ink-700)', lineHeight: '1.75', marginBottom: '10px' }}>Contact the {selectedCampus.label} campus admissions team.</p>
                {campusContact.phone && <p><a href={`tel:${campusContact.phoneTel}`} style={{ color: 'var(--green-900)', fontWeight: 600 }}>{campusContact.phone}</a></p>}
                {campusContact.whatsapp && <p><a href={campusContact.whatsappLink} target="_blank" rel="noreferrer" style={{ color: 'var(--green-900)', fontWeight: 600 }}>WhatsApp {campusContact.whatsapp}</a></p>}
                {campusContact.email && <p><a href={`mailto:${campusContact.email}`} style={{ color: 'var(--green-900)', fontWeight: 600 }}>{campusContact.email}</a></p>}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
