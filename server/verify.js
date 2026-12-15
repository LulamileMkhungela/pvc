import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { createWorker } from 'tesseract.js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const LANG_PATH = path.resolve('node_modules/@tesseract.js-data/eng/4.0.0_best_int');

const DOC_RULES = {
  id: {
    label: 'ID / Birth Certificate',
    keywords: ['identity', 'id', 'identification', 'birth', 'certificate', 'republic', 'south africa', 'national', 'passport', 'date of birth', 'born'],
    minText: 20,
  },
  results: {
    label: 'Results / Report',
    keywords: ['result', 'report', 'statement', 'grade', 'matric', 'certificate', 'subject', 'school', 'national senior', 'academic', 'pass', 'level', 'mark'],
    minText: 20,
  },
  proof_of_residence: {
    label: 'Proof of Residence',
    keywords: ['address', 'residence', 'municipal', 'account', 'statement', 'utility', 'ward', 'erf', 'street', 'town', 'city', 'po box', 'postal', 'date'],
    minText: 20,
  },
  proof_of_payment: {
    label: 'Proof of Payment',
    keywords: ['proof of payment', 'payment', 'amount', 'reference', 'transaction', 'beneficiary', 'paid', 'deposit', 'eft', 'transfer', 'bank', 'date', 'account', 'receipt'],
    minText: 15,
  },
  photo: {
    label: 'Photo',
    keywords: [],
    minText: 0,
  },
  other: {
    label: 'Document',
    keywords: [],
    minText: 10,
  },
};

function normalize(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function safeText(s, max = 2000) {
  return String(s || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function extractAmounts(text) {
  const matches = String(text || '').match(/(?:r|zar)\s*([0-9]{1,3}(?:[ ,][0-9]{3})*(?:[.,][0-9]{2})|[0-9]+(?:[.,][0-9]{2})?)/gi) || [];
  return matches.map(m => {
    const num = m.replace(/[^0-9.,]/g, '').replace(/,/g, '');
    const v = Number.parseFloat(num);
    return Number.isFinite(v) ? v : null;
  }).filter(v => v !== null);
}

function extractDates(text) {
  const t = String(text || '');
  const patterns = [
    /\b(20\d{2}[-/\.]\d{1,2}[-/\.]\d{1,2})\b/g,
    /\b(\d{1,2}[-/\.]\d{1,2}[-/\.]20\d{2})\b/g,
    /\b(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+20\d{2})\b/gi,
  ];
  const out = [];
  for (const p of patterns) {
    let m;
    while ((m = p.exec(t)) !== null) out.push(m[1]);
  }
  return out.slice(0, 5);
}

function parseDateLoose(s) {
  if (!s) return null;
  const t = String(s).trim();
  // yyyy-mm-dd or yyyy/mm/dd
  let m = t.match(/^(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = t.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})$/);
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
}

function nameTokens(name) {
  return normalize(name)
    .split(/[^a-z]+/)
    .filter(w => w.length >= 3 && !['the','and','for','applicant','student','learner'].includes(w));
}

function countNameMatches(text, name) {
  const tokens = nameTokens(name);
  if (tokens.length === 0) return { matched: 0, total: 0 };
  const hay = normalize(text);
  let matched = 0;
  for (const tok of tokens) if (hay.includes(tok)) matched++;
  return { matched, total: tokens.length };
}

async function extractTextFromImage(filePath) {
  const worker = await createWorker('eng', 1, {
    langPath: LANG_PATH,
    gzip: true,
    cacheMethod: 'none',
    logger: () => {},
  });
  try {
    const { data } = await worker.recognize(filePath);
    return { text: data?.text || '', confidence: data?.confidence || 0 };
  } finally {
    await worker.terminate();
  }
}

async function extractTextFromPdf(filePath) {
  const buf = fs.readFileSync(filePath);
  const data = await pdfParse(buf).catch(() => ({ text: '', numpages: 0 }));
  return { text: data?.text || '', pages: data?.numpages || 0 };
}

function isImage(mime, name) {
  return /^image\/(png|jpe?g|webp|gif|bmp|tiff?)$/i.test(mime || '') || /\.(png|jpe?g|webp|gif|bmp|tif|tiff)$/i.test(name || '');
}
function isPdf(mime, name) {
  return mime === 'application/pdf' || /\.pdf$/i.test(name || '');
}

export async function verifyDocument({ filePath, originalName, mimeType, docType, fields = {} }) {
  const checks = [];
  const rule = DOC_RULES[docType] || DOC_RULES.other;
  const size = fs.statSync(filePath).size;
  const extOk = isImage(mimeType, originalName) || isPdf(mimeType, originalName);
  checks.push({
    label: 'File type',
    ok: extOk,
    detail: extOk ? `Accepted file type (${mimeType || path.extname(originalName) || 'file'}).` : 'Unsupported file type. Please upload a PDF or image (JPG, PNG).',
  });
  checks.push({
    label: 'File size',
    ok: size >= 1024 && size <= 10 * 1024 * 1024,
    detail: size < 1024 ? 'File is too small to be a valid document.' : size > 10 * 1024 * 1024 ? 'File is too large (max 10MB).' : `File size looks good (${Math.max(1, Math.round(size / 1024))} KB).`,
  });

  let text = '';
  let ocrConfidence = null;
  let extractionMethod = 'none';

  try {
    if (isPdf(mimeType, originalName)) {
      const r = await extractTextFromPdf(filePath);
      text = r.text || '';
      extractionMethod = 'pdf-text';
      checks.push({
        label: 'Document readable',
        ok: text.trim().length >= 10,
        detail: text.trim().length >= 10 ? `Text was read from the PDF${r.pages ? ` (${r.pages} page${r.pages === 1 ? '' : 's'})` : ''}.` : 'Could not read text from this PDF. Please upload a clearer PDF.',
      });
    } else if (isImage(mimeType, originalName)) {
      const r = await extractTextFromImage(filePath);
      text = r.text || '';
      ocrConfidence = r.confidence;
      extractionMethod = 'ocr-image';
      checks.push({
        label: 'Document readable',
        ok: text.trim().length >= 10,
        detail: text.trim().length >= 10 ? 'Text was detected in the uploaded image.' : 'Could not read clear text from this image. Please upload a clearer photo or PDF.',
      });
    } else {
      checks.push({ label: 'Document readable', ok: false, detail: 'File type is not supported for verification.' });
    }
  } catch (err) {
    checks.push({ label: 'Document readable', ok: false, detail: `Could not read the document. Please upload a clear PDF or image. (${err.message || 'read error'})` });
  }

  const textNorm = normalize(text);
  const textLen = textNorm.length;

  // keyword relevance
  if (rule.keywords.length > 0) {
    const foundKeywords = rule.keywords.filter(k => textNorm.includes(normalize(k)));
    const minHits = docType === 'proof_of_payment' ? 3 : 2;
    const ok = foundKeywords.length >= minHits;
    checks.push({
      label: `${rule.label} content`,
      ok,
      detail: ok
        ? `Document looks like a ${rule.label.toLowerCase()} (found: ${foundKeywords.slice(0, 5).join(', ')}).`
        : `This does not look like a ${rule.label.toLowerCase()}. Expected ${rule.label.toLowerCase()} details were not found clearly.`,
    });
  }

  // Name match
  const fullName = fields.fullName || fields.name || '';
  const nameMatch = countNameMatches(text, fullName);
  if (fullName && nameTokens(fullName).length > 0) {
    const ok = nameMatch.total <= 1 ? nameMatch.matched >= 1 : nameMatch.matched >= Math.min(2, nameMatch.total);
    checks.push({
      label: 'Name match',
      ok,
      detail: ok
        ? `The name on the document matches the application (${nameMatch.matched}/${nameMatch.total} name parts found).`
        : `The applicant name was not clearly found on the document. Make sure the document belongs to ${fullName}.`,
    });
  }

  // ID number match
  const idNumber = String(fields.idNumber || '').replace(/\s+/g, '');
  if (idNumber && docType === 'id') {
    const idInText = text.replace(/\s+/g, '').includes(idNumber);
    const partial = idNumber.length >= 6 && text.replace(/\s+/g, '').includes(idNumber.slice(0, 6));
    checks.push({
      label: 'ID number match',
      ok: idInText || partial,
      detail: idInText ? 'The ID number entered matches the document.' : partial ? 'Part of the ID number was found on the document.' : 'The ID number entered was not found on this document.',
    });
  }

  // Proof of payment specific checks
  const amounts = extractAmounts(text);
  const dates = extractDates(text);
  const parsedDates = dates.map(parseDateLoose).filter(Boolean);
  let amountFound = null;
  let dateFound = dates[0] || null;
  let referenceFound = null;

  if (docType === 'proof_of_payment') {
    const expectedAmount = Number(fields.amount || 0);
    const amountMatch = expectedAmount > 0 ? amounts.some(a => Math.abs(a - expectedAmount) < 0.01) : amounts.length > 0;
    amountFound = expectedAmount > 0 ? (amounts.find(a => Math.abs(a - expectedAmount) < 0.01) ?? amounts[0] ?? null) : (amounts[0] ?? null);
    checks.push({
      label: 'Payment amount',
      ok: amountMatch,
      detail: expectedAmount > 0
        ? (amountMatch ? `The payment amount R${expectedAmount.toFixed(2)} was found on the document.` : `The expected amount R${expectedAmount.toFixed(2)} was not found on this document. Found amounts: ${amounts.length ? amounts.map(a => `R${a.toFixed(2)}`).slice(0,4).join(', ') : 'none'}.`)
        : (amounts.length ? `An amount was found (${amounts.slice(0,3).map(a=>`R${a.toFixed(2)}`).join(', ')}).` : 'No payment amount was found on the document.'),
    });

    const ref = String(fields.reference || '').trim();
    let refOk = false;
    if (ref) {
      refOk = normalize(text).includes(normalize(ref)) || text.replace(/\s+/g,'').toLowerCase().includes(ref.replace(/\s+/g,'').toLowerCase());
      referenceFound = refOk ? ref : null;
      checks.push({
        label: 'Reference / name',
        ok: refOk || (nameMatch.matched > 0),
        detail: refOk ? 'The reference was found on the proof of payment.' : (nameMatch.matched > 0 ? 'Reference not found, but the applicant name appears on the document.' : 'The reference or applicant name was not found on the proof of payment.'),
      });
    } else {
      referenceFound = null;
      checks.push({
        label: 'Reference / name',
        ok: nameMatch.matched > 0 || /reference|ref|beneficiary|recipient/i.test(text),
        detail: nameMatch.matched > 0 ? 'The applicant name appears on the document.' : (/reference|ref|beneficiary/i.test(text) ? 'A reference/beneficiary field was detected.' : 'No clear reference or applicant name was found on the proof of payment.'),
      });
    }

    // date plausibility
    if (parsedDates.length > 0) {
      const now = new Date();
      const maxFuture = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
      const minPast = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      const plausible = parsedDates.some(d => d <= maxFuture && d >= minPast);
      checks.push({
        label: 'Payment date',
        ok: plausible,
        detail: plausible ? `A valid recent payment date was found (${dates[0]}).` : `The date on the document does not look recent/plausible (${dates[0]}).`,
      });
    } else {
      checks.push({ label: 'Payment date', ok: false, detail: 'No clear payment date was found on the document.' });
    }

    // suspiciously low text / likely irrelevant image
    checks.push({
      label: 'Document authenticity signals',
      ok: textLen >= 30 && (foundCount(checks) >= 2),
      detail: textLen < 30
        ? 'Very little readable information was found. Upload the actual proof of payment (PDF or clear screenshot).'
        : 'The document contains readable payment-related information.',
    });
  }

  // generic minimum text
  if (rule.minText > 0 && docType !== 'proof_of_payment') {
    checks.push({
      label: 'Readable content',
      ok: textLen >= rule.minText,
      detail: textLen >= rule.minText ? 'Enough readable content was found.' : 'Not enough readable content was found. Please upload a clearer document.',
    });
  }

  // photo special case
  if (docType === 'photo') {
    const ok = isImage(mimeType, originalName) && size >= 5 * 1024;
    return {
      ok,
      verdict: ok ? 'pass' : 'fail',
      score: ok ? 100 : 0,
      checks: [
        checks[0],
        checks[1],
        { label: 'Photo', ok, detail: ok ? 'Photo file looks valid.' : 'Please upload a clear photo image (JPG/PNG).' },
      ],
      extracted: { textPreview: '', amountFound: null, dateFound: null, referenceFound: null, nameMatch },
    };
  }

  const hardFails = checks.filter(c => c.ok === false);
  const requiredPasses = checks.filter(c => c.ok === true);
  const score = checks.length ? Math.round((requiredPasses.length / checks.length) * 100) : 0;

  // decision rules
  let ok = false;
  if (docType === 'proof_of_payment') {
    const hasAmount = checks.find(c => c.label === 'Payment amount')?.ok;
    const hasContent = checks.find(c => c.label === `${rule.label} content`)?.ok;
    const hasDate = checks.find(c => c.label === 'Payment date')?.ok;
    const hasReadable = checks.find(c => c.label === 'Document readable')?.ok;
    const hasRefOrName = checks.find(c => c.label === 'Reference / name')?.ok;
    // strict: must be readable, look like proof of payment, have amount and date, and have ref or name
    ok = Boolean(hasReadable && hasContent && hasAmount && hasDate && hasRefOrName);
  } else {
    const hasReadable = checks.find(c => c.label === 'Document readable')?.ok;
    const hasContent = checks.find(c => c.label === `${rule.label} content`)?.ok;
    // if we have name/id fields, require them when provided
    const nameCheck = checks.find(c => c.label === 'Name match');
    const idCheck = checks.find(c => c.label === 'ID number match');
    const nameOk = nameCheck ? nameCheck.ok : true;
    const idOk = idCheck ? idCheck.ok : true;
    ok = Boolean(hasReadable && hasContent && nameOk && idOk);
    // if no keywords rule (other) then rely on readable + size/type
    if (rule.keywords.length === 0) ok = Boolean(checks[0].ok && checks[1].ok && (textLen >= 10 || isPdf(mimeType, originalName) || isImage(mimeType, originalName)));
  }

  return {
    ok,
    verdict: ok ? 'pass' : 'fail',
    score,
    checks,
    extracted: {
      textPreview: safeText(text, 350),
      amountFound,
      dateFound,
      referenceFound,
      nameMatch,
      method: extractionMethod,
      ocrConfidence,
    },
  };
}

function foundCount(checks) {
  return checks.filter(c => c.ok).length;
}
