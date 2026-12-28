/** Sum of each digit times its weight. */
export const weighted = (values: readonly number[], weights: readonly number[]) =>
  weights.reduce((sum, w, i) => sum + w * values[i], 0);
export const digits = (s: string) => [...s].map(Number);

/** Trimmed lines, skipping blank ones. */
export const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);

const ONES = ['', 'tahi', 'rua', 'toru', 'whā', 'rima', 'ono', 'whitu', 'waru', 'iwa'];
const multiple = (d: number, word: string) => `${d === 1 ? 'kotahi' : ONES[d]} ${word}`;
/** Whole numbers 1 to 9999 in te reo Māori: 1998 -> "kotahi mano, iwa rau, iwa tekau mā waru". */
export function maoriNumber(n: number): string {
  const [th, h, t, o] = digits(String(n).padStart(4, '0'));
  const parts: string[] = [];
  if (th) parts.push(multiple(th, 'mano'));
  if (h) parts.push(multiple(h, 'rau'));
  const ten = t === 0 ? '' : t === 1 ? 'tekau' : `${ONES[t]} tekau`;
  if (ten) parts.push(o ? `${ten} mā ${ONES[o]}` : ten);
  else if (o) parts.push(parts.length ? `mā ${ONES[o]}` : ONES[o]);
  return parts.join(', ');
}
