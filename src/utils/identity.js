// A South African ID encodes YYMMDD; a passport or other document does not.
export function saIdDobMatches(idNumber, dateOfBirth) {
  const id = String(idNumber || '').replace(/\s/g, '');
  if (!/^\d{13}$/.test(id) || !dateOfBirth) return true;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth);
  if (!match) return false;
  const [, year, month, day] = match;
  const date = new Date(`${year}-${month}-${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateOfBirth) return false;
  return id.slice(0, 6) === year.slice(2) + month + day;
}
