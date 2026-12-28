const f = (min: number, max: number) =>
  new Intl.NumberFormat('en-NZ', { minimumFractionDigits: min, maximumFractionDigits: max });
/** Avoid "-0" and binary float noise such as 1.005 rounding down. */
const clean = (n: number, dp: number) => {
  // Beyond 1e15 a double has no decimals left to round, and exponent notation breaks the trick below.
  if (Math.abs(n) >= 1e15) return n;
  const r = Number(Math.round(Number(Math.abs(n).toFixed(9) + `e${dp}`)) + `e-${dp}`);
  return n < 0 && r !== 0 ? -r : r;
};
/** 1234.5 -> "1,234.5" (up to dp decimals, trailing zeros dropped). */
export const num = (n: number, dp = 2) => f(0, dp).format(clean(n, dp));
/** 1234.5 -> "1,234.50" (always dp decimals). */
export const fixed = (n: number, dp = 2) => f(dp, dp).format(clean(n, dp));
/** 1234.5 -> "$1,234.50"; money(1234.5, 0) -> "$1,235". */
export const money = (n: number, dp = 2) => {
  const r = clean(n, dp);
  return `${r < 0 ? '-' : ''}$${f(dp, dp).format(Math.abs(r))}`;
};
/** 12.345 -> "12.35%". Takes a percentage, not a fraction. */
export const pct = (n: number, dp = 2) => `${num(n, dp)}%`;
/** plural(1, 'day') -> "1 day"; plural(2, 'day') -> "2 days". */
export const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;
/** 125 -> "2 h 5 min". */
export const hm = (minutes: number) => {
  const t = Math.round(minutes);
  const h = Math.floor(t / 60);
  const m = t % 60;
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`;
};
export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
