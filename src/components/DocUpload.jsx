import React, { useRef, useState } from 'react';
import { verifyLocalDocument } from '../utils/localDocument.js';

function statusLabel(status) {
  if (status === 'verifying') return 'Verifying document...';
  if (status === 'pass') return 'Checks passed';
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
  const requestRef = useRef(0);

  async function handleFile(file) {
    if (!file) return;
    const request = ++requestRef.current;
    setError('');
    setStatus('verifying');
    setResult(null);
    try {
      const data = await verifyLocalDocument(file, docType, fields);
      if (request !== requestRef.current) return;
      setResult(data);
      setStatus(data.verdict === 'pass' ? 'pass' : 'fail');
      onChange?.({ file, name: file.name, verdict: data.verdict, result: data });
    } catch (err) {
      if (request !== requestRef.current) return;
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
    requestRef.current++;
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
      {result && <p className="doc-upload-hint">Checked on this device. Automated checks can make mistakes and cannot establish authenticity or confirm payment.</p>}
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
