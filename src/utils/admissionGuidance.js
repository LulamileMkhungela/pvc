// Illustrative placeholders only, not an admissions policy or eligibility check.
const guidance = {
  'Electrical Engineering': 'N4: Grade 12 with Mathematics 50% and Physical Sciences 50%.',
  'Mechanical Engineering': 'N4: Grade 12 with Mathematics 50% and Physical Sciences 50%.',
  'Financial Management': 'N4: Grade 12 with English 40% and Mathematics 40% or Mathematical Literacy 50%.',
  'Business Management': 'N4: Grade 12 with English 40% and Mathematics 40% or Mathematical Literacy 50%.',
  'Public Management': 'N4: Grade 12 with English 40% and Mathematics or Mathematical Literacy 40%.',
  'Public Relations': 'N4: Grade 12 with English 50% and Mathematics or Mathematical Literacy 40%.',
  'Human Resource Management': 'N4: Grade 12 with English 40% and Mathematics or Mathematical Literacy 40%.',
  'Management Assistant': 'N4: Grade 12 with English 40% and Mathematics or Mathematical Literacy 40%.',
  'Cisco IT / Networking': 'Example: Grade 12 with English 40% and Mathematics or Mathematical Literacy 40%.',
};
export function admissionGuidance(name = '') {
  return Object.entries(guidance).find(([key]) => name.startsWith(key))?.[1] || 'Example entry requirements are not yet available for this programme.';
}
