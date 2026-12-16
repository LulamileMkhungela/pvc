// These documents are generated only from the site's example programme data.
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export function schoolDocument(item, campus, type) {
  const name = escapeHtml(item.name);
  const location = escapeHtml(campus.label);
  const disclaimer = 'Example only: fees, subjects and availability are illustrative and are not an official offer or quote.';
  const list = items => `<ul>${items.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`;
  const details = type === 'fees'
    ? `<h2>Example school fees</h2><p>R${item.price.toLocaleString('en-ZA')} per month (illustrative only).</p><p>Registration, materials and other charges are not included in this example. This document is not a payment instruction.</p>`
    : `<h2>About this programme</h2><p>${escapeHtml(item.description)}</p><h2>${item.commercial ? 'Example science subjects' : 'Example subjects'}</h2>${list(item.subjects)}${item.commercial ? `<h2>Example commercial subjects</h2>${list(item.commercial)}` : ''}<h2>Example fees</h2><p>R${item.price.toLocaleString('en-ZA')} per month (illustrative only).</p>`;
  const availability = item.availability === 'not-confirmed' ? 'This programme is a concept and is not confirmed as available.' : item.availability === 'partial' ? 'Grades 8–9 have an application form; Grade 7 availability is not confirmed.' : 'Grade 8–12 applications are available.';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} – ${type === 'fees' ? 'fee guide' : 'brochure'}</title><style>body{font-family:Arial,sans-serif;color:#21314b;line-height:1.6;max-width:800px;margin:40px auto;padding:0 24px}h1,h2{color:#23457a}.notice{background:#fff5db;padding:16px;border-left:4px solid #e3a321}li{margin-bottom:5px}@media print{body{margin:0}}</style></head><body><p>PLAINVIEW HIGH SCHOOL · ${location}</p><h1>${name}</h1><p class="notice"><strong>${disclaimer}</strong> ${availability}</p>${details}<p>Print this page or use your browser’s Print → Save as PDF option.</p></body></html>`;
}
export function downloadSchoolDocument(item, campus, type) {
  const url = URL.createObjectURL(new Blob([schoolDocument(item, campus, type)], { type: 'text/html;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${item.slug}-${type === 'fees' ? 'school-fees' : 'brochure'}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
