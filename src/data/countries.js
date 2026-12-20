// Phone country codes offered on the order forms. To add a country later, add one line here
// (and, when you start selling in another currency, its `currency`).
export const COUNTRIES = [
  { code: '970', label: { ar: '+970', en: '+970' }, currency: 'ILS' },
  { code: '972', label: { ar: '+972', en: '+972' }, currency: 'ILS' },
];
export const DEFAULT_CC = COUNTRIES[0].code;

// Full international number from the chosen country code and what the customer typed.
// "0599123456" + 970 -> "+970599123456"; "+972 52 123 4567" or "00972521234567" -> "+972521234567"; anything else -> ''
export function normalizePhone(cc, raw) {
  const s = String(raw || '').trim(); if (!s) return '';
  let d = s.replace(/\D/g, '');
  if (s.startsWith('+') || d.startsWith('00')) { if (d.startsWith('00')) d = d.slice(2); }
  else d = cc + d.replace(/^0+/, '');
  return /^\d{9,15}$/.test(d) ? '+' + d : '';
}
// Digits for a wa.me link from a saved number. Old numbers saved as 05xxxxxxxx use the default country code.
export function waDigits(n) {
  const s = String(n || '').trim(); let d = s.replace(/\D/g, ''); if (!d) return '';
  if (s.startsWith('+')) return d;
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith('0')) return DEFAULT_CC + d.replace(/^0+/, '');
  return d;
}
