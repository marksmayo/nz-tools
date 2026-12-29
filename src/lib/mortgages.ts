import { amortise, balanceAfter, payment, periodsToRepay } from './finance';
import { money, plural } from './format';
import { ToolError, type NumberField } from './types';

type Extra = Partial<Omit<NumberField, 'type' | 'label' | 'default'>>;
/** A dollar amount input. */
export const dollars = (label: string, value: number, extra: Extra = {}): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 50_000_000, prefix: '$', ...extra });
/** An annual interest or growth rate input. */
export const yearlyRate = (label: string, value: number, extra: Extra = {}): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 30, suffix: '% a year', ...extra });
/** A plain percentage input. */
export const percent = (label: string, value: number, extra: Extra = {}): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 100, suffix: '%', ...extra });
/** A whole number of years. */
export const wholeYears = (label: string, value: number, extra: Extra = {}): NumberField =>
  ({ type: 'number', label, default: value, min: 1, max: 40, integer: true, suffix: 'years', ...extra });

/** 27 -> "2 years 3 months", rounded to the nearest month. */
export const duration = (months: number) => {
  const m = Math.round(months);
  const parts = [[Math.floor(m / 12), 'year'], [m % 12, 'month']] as const;
  return parts.filter(([n]) => n > 0).map(([n, unit]) => plural(n, unit)).join(' ') || '0 months';
};
/** Interest paid over the first `k` of `n` level repayments. */
export const interestOver = (loan: number, r: number, n: number, k: number) => {
  const pay = payment(loan, r, n);
  return pay * k - (loan - balanceAfter(loan, r, pay, k));
};
/** Pay a loan off at a payment the visitor chose, refusing payments that take over 100 years. */
export function clearLoan(loan: number, r: number, pay: number, perYear: number) {
  if (periodsToRepay(loan, r, pay) > 100 * perYear) {
    throw new ToolError(`A repayment of ${money(pay)} would not clear this loan within 100 years. The first period’s interest is ${money(loan * r)}, so enter a larger repayment.`);
  }
  return amortise(loan, r, pay);
}
/** Pay a loan down when the payment varies, or savings of `offset` cancel part of the interest. */
export function simulate(loan: number, r: number, pay: (period: number) => number, offset = 0) {
  const balances = [loan];
  let balance = loan;
  let interest = 0;
  while (balance > 0.005) {
    const i = Math.max(0, balance - offset) * r;
    interest += i;
    balance = Math.max(0, balance + i - pay(balances.length));
    balances.push(balance);
  }
  return { periods: balances.length - 1, interest, balances };
}
/** Balance at the end of each year from 0 to `years`, 0 once the loan is cleared. */
export const byYear = (balances: number[], perYear: number, years: number) =>
  Array.from({ length: years + 1 }, (_, i) => balances[i * perYear] ?? 0);
export const yearLabels = (years: number) => Array.from({ length: years + 1 }, (_, i) => String(i));
