import React, { useRef, useState } from 'react';
import { apiUrl, apiUnavailable } from '../utils/api.js';

function statusLabel(status) {
  if (status === 'verifying') return 'Verifying document...';
  if (status === 'pass') return 'Verified';
  if (status === 'fail') return 'Could not verify';
  return 'Not checked yet';
}

export default function DocUpload({
  label,
  required = false,
  docType,
  accept = '.pdf,image/*',
  hint,
  fields = {},
  value,
  onChange,
}) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | verifying | pass | fail
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function handleFile(file) {
    if (!file) return;
    if (apiUnavailable) { setStatus('fail'); setError('Document checks are unavailable in this static preview.'); onChange?.(null); return; }
    setError('');
    setStatus('verifying');
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('docType', docType);
      if (fields.fullName) fd.append('fullName', fields.fullName);
      if (fields.idNumber) fd.append('idNumber', fields.idNumber);
      if (fields.reference) fd.append('reference', fields.reference);
      if (fields.amount) fd.append('amount', String(fields.amount));
      const res = await fetch(apiUrl('/api/verify-document'), { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Verification failed.');
      setResult(data);
      setStatus(data.verdict === 'pass' ? 'pass' : 'fail');
      onChange?.({ file, name: file.name, verdict: data.verdict, result: data });
    } catch (err) {
      setStatus('fail');
      setError(err.message || 'Could not verify this document.');
      onChange?.({ file, name: file.name, verdict: 'fail', result: null, error: err.message });
    }
  }

  function onInputChange(e) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function clear() {
    setStatus('idle');
    setResult(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
    onChange?.(null);
  }

  return (
    <div className={`doc-upload ${status}`}>
      <div className="doc-upload-head">
        <div>
          <div className="doc-upload-label">{label} {required && <span className="req">*</span>}</div>
          {hint && <div className="doc-upload-hint">{hint}</div>}
        </div>
        <span className={`doc-status-pill ${status}`}>{statusLabel(status)}</span>
      </div>
      <div className="doc-upload-row">
        <input ref={inputRef} type="file" accept={accept} onChange={onInputChange} className="doc-upload-input" aria-label={label} />
        {value?.name && <button type="button" className="link-btn" onClick={clear}>Remove</button>}
      </div>
      {value?.name && <div className="doc-file-name">File: {value.name}</div>}
      {error && <div className="field-error" style={{ marginTop: '8px' }}>{error}</div>}
      {result?.checks && (
        <div className="doc-checks">
          {result.checks.map((c, i) => (
            <div key={i} className={`doc-check ${c.ok ? 'ok' : 'bad'}`}>
              <span className="doc-check-icon" aria-hidden="true">{c.ok ? '✓' : '✕'}</span>
              <span><strong>{c.label}:</strong> {c.detail}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
