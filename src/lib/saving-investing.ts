import { age, diffDays } from './dates';
import { PER_YEAR, type FREQUENCY } from './finance';
import { plural } from './format';
import type { NumberField } from './types';

type Extra = Partial<NumberField>;
/** Shorthand for the money, percentage and whole number fields these tools use many of. */
export const dollars = (label: string, value: number, extra: Extra = {}): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 10_000_000, prefix: '$', ...extra });
export const percent = (label: string, value: number, extra: Extra = {}): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 100, suffix: '%', ...extra });
export const whole = (label: string, value: number, extra: Extra = {}): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 1000, integer: true, ...extra });

/** Keys are the rate as a percentage. The ".0" keeps the options in order. */
export const RWT = {
  '10.5': '10.5% (income up to $15,600)', '17.5': '17.5% ($15,601 to $53,500)', '30.0': '30% ($53,501 to $78,100)',
  '33.0': '33% ($78,101 to $180,000)', '39.0': '39% (over $180,000)', '45.0': '45% (no IRD number given)',
} as const;
export const PIR = { '10.5': '10.5%', '17.5': '17.5%', '28.0': '28%' } as const;

/** "0" to "n", for charts by year. */
export const yearLabels = (n: number) => Array.from({ length: n + 1 }, (_, i) => String(i));
/** 14 -> "1 year 2 months". Part months round up. */
export function span(months: number): string {
  const total = Math.ceil(months - 1e-6);
  const y = Math.floor(total / 12);
  const m = total % 12;
  if (y === 0) return plural(m, 'month');
  return m === 0 ? plural(y, 'year') : `${plural(y, 'year')} ${plural(m, 'month')}`;
}
/** Whole paydays that fit between two dates, a <= b. */
export function paysBetween(a: string, b: string, frequency: keyof typeof FREQUENCY): number {
  if (frequency === 'monthly') {
    const { years, months } = age(a, b);
    return years * 12 + months;
  }
  return Math.floor(diffDays(a, b) / (364 / PER_YEAR[frequency]));
}
