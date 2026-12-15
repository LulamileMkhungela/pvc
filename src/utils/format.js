export function formatPrice(cents) {
  const rands = (cents || 0) / 100;
  return 'R ' + rands.toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function classNames(...parts) {
  return parts.filter(Boolean).join(' ');
}
