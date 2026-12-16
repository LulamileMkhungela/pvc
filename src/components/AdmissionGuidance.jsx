import React from 'react';
import { admissionGuidance } from '../utils/admissionGuidance.js';

export default function AdmissionGuidance({ course }) {
  return <div className="form-hint" style={{ margin: '8px 0 12px', lineHeight: 1.6 }}>
    <strong>Illustrative entry requirements (placeholder, not official):</strong> {admissionGuidance(course)}
    {' '}For N5 and N6, an example progression is N4 and N5 respectively. These example marks do not determine admission.
  </div>;
}
