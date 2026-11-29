const tr = new Intl.NumberFormat('tr-TR');

/** 1.234.567 ₺ */
export function tl(n: number) {
  return `${tr.format(Math.round(n))} ₺`;
}

/** 12,5 M ₺ · 1,2 Mr ₺ · 3,4 B € */
export function tlShort(n: number, sym = '₺') {
  const sign = n < 0 ? '−' : '';
  const a = Math.abs(n);
  const f = (v: number, unit: string) => `${sign}${v.toLocaleString('tr-TR', { maximumFractionDigits: v < 10 ? 2 : 1 })} ${unit}${sym}`;
  if (a >= 1e12) return f(a / 1e12, 'Trilyon ');
  if (a >= 1e9) return f(a / 1e9, 'Mr ');
  if (a >= 1e6) return f(a / 1e6, 'M ');
  if (a >= 1e4) return f(a / 1e3, 'B ');
  return `${sign}${tr.format(Math.round(a))} ${sym}`;
}

/** Ülkenin yerel parasıyla: ₺ karşılığı tutarı çevirip yazar. */
export function local(tlAmount: number, cur: string, rate: number) {
  return tlShort(tlAmount / rate, cur);
}

export function signed(n: number, sym = '₺') {
  return (n >= 0 ? '+' : '') + tlShort(n, sym);
}

export function pct(n: number) {
  return `%${Math.round(n * 100)}`;
}

export function clock(hour: number) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function hoursLabel(h: number) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return mm ? `${hh} sa ${mm} dk` : `${hh} sa`;
}

export function mmss(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
export function weekday(day: number) {
  return DAYS[(day - 1) % 7];
}
