import { RATES } from '../data/rates';

export interface CommissionTerms {
  /** Fixed charge added to the commission. */
  base: number;
  /** Price the first rate applies up to. */
  tier: number;
  /** Percentages. */
  first: number;
  rest: number;
}
/** Real estate commission before and after GST. */
export function commission(price: number, { base, tier, first, rest }: CommissionTerms) {
  const before = base + (Math.min(price, tier) * first) / 100 + (Math.max(0, price - tier) * rest) / 100;
  const gst = before * RATES.gst;
  return { before, gst, total: before + gst };
}
/** Growth rate in percent a year that turns `from` into `to`. */
export const annualGrowth = (from: number, to: number, years: number) => ((to / from) ** (1 / years) - 1) * 100;
/** Value after `years` at `rate` percent a year. */
export const grow = (value: number, rate: number, years: number) => value * (1 + rate / 100) ** years;
