import { RATES } from '../data/rates';

export interface Band { upTo: number; rate: number }
/** Tax on `amount` through progressive bands. */
export const banded = (amount: number, bands: readonly Band[]) => {
  let tax = 0;
  let from = 0;
  for (const { upTo, rate } of bands) {
    if (amount > from) tax += (Math.min(amount, upTo) - from) * rate;
    from = upTo;
  }
  return tax;
};
/** Rate of the band that `amount` falls in. The last band must be open ended. */
export const bandRate = (amount: number, bands: readonly Band[]) =>
  (bands.find((b) => amount <= b.upTo) as Band).rate;

export const incomeTax = (annual: number) => banded(annual, RATES.incomeTax);
/** Rate on the next dollar earned. */
export const marginalRate = (annual: number) => bandRate(annual + 0.01, RATES.incomeTax);
export const accLevy = (annual: number) => Math.min(annual, RATES.acc.maxEarnings) * RATES.acc.earnersLevy;
export const studentLoan = (annual: number) =>
  Math.max(0, annual - RATES.studentLoan.threshold) * RATES.studentLoan.rate;
/** Employer superannuation contribution tax rate, from salary plus gross employer contributions. */
export const esctRate = (annual: number) => bandRate(annual, RATES.esct);

export interface PayOptions { kiwisaver?: number; hasStudentLoan?: boolean }
/** Annual take-home breakdown on the M tax code. kiwisaver is a fraction, e.g. 0.035. */
export function takeHome(gross: number, { kiwisaver = 0, hasStudentLoan = false }: PayOptions = {}) {
  const tax = incomeTax(gross);
  const acc = accLevy(gross);
  const ks = gross * kiwisaver;
  const loan = hasStudentLoan ? studentLoan(gross) : 0;
  return { gross, tax, acc, kiwisaver: ks, studentLoan: loan, net: gross - tax - acc - ks - loan };
}
/** Gross pay that gives the target net pay. */
export function grossFromNet(net: number, options: PayOptions = {}): number {
  let lo = net;
  let hi = net * 3 + 1;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (takeHome(mid, options).net < net) lo = mid;
    else hi = mid;
  }
  return hi;
}
