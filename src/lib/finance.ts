export const FREQUENCY = { weekly: 'Weekly', fortnightly: 'Fortnightly', monthly: 'Monthly' } as const;
export const PER_YEAR = { weekly: 52, fortnightly: 26, monthly: 12, quarterly: 4, annually: 1 } as const;

/** Level payment that clears `principal` over `n` periods at `rate` (a fraction) per period. */
export const payment = (principal: number, rate: number, n: number) =>
  rate === 0 ? principal / n : (principal * rate) / (1 - (1 + rate) ** -n);
/** Balance after `k` payments of `pay`. */
export const balanceAfter = (principal: number, rate: number, pay: number, k: number) =>
  rate === 0 ? principal - pay * k : principal * (1 + rate) ** k - (pay * ((1 + rate) ** k - 1)) / rate;
/** Future value of a lump sum plus a contribution at the end of each period. */
export const futureValue = (lump: number, contribution: number, rate: number, n: number) =>
  rate === 0 ? lump + contribution * n : lump * (1 + rate) ** n + (contribution * ((1 + rate) ** n - 1)) / rate;
/** Rate for one period that adds up to `yearly` percent after a year: 5% a year is 0.0939% a week. */
export const perPeriod = (yearly: number, periods: number) => (1 + yearly / 100) ** (1 / periods) - 1;
/** Loan a level payment can support. */
export const presentValue = (pay: number, rate: number, n: number) =>
  rate === 0 ? pay * n : (pay * (1 - (1 + rate) ** -n)) / rate;
/** Periods to clear a loan. Infinity when the payment never covers the interest. */
export const periodsToRepay = (principal: number, rate: number, pay: number) =>
  rate === 0 ? principal / pay : pay <= principal * rate ? Infinity : -Math.log(1 - (principal * rate) / pay) / Math.log(1 + rate);

export interface Amortisation { periods: number; interest: number; balances: number[] }
/** Simulate a loan period by period with a fixed payment, reducing the last one. balances[0] is the opening balance. */
export function amortise(principal: number, rate: number, pay: number, maxPeriods = 5200): Amortisation {
  const balances = [principal];
  let balance = principal;
  let interest = 0;
  while (balance > 0.005 && balances.length <= maxPeriods) {
    const i = balance * rate;
    interest += i;
    balance = Math.max(0, balance + i - pay);
    balances.push(balance);
  }
  return { periods: balances.length - 1, interest, balances };
}
/** Root of a function that changes sign between lo and hi. */
export function solve(fn: (x: number) => number, lo: number, hi: number): number {
  const rising = fn(hi) > fn(lo);
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (fn(mid) > 0 === rising) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}
