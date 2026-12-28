import { RATES } from '../data/rates';
import { futureValue } from './finance';
import { employerContribution } from './tax-pay';

/** Keys keep a decimal place so that browsers list them in this order. */
export const CONTRIBUTION = { '3.0': '3% (temporary lower rate)', '3.5': '3.5%', '4.0': '4%', '6.0': '6%', '8.0': '8%', '10.0': '10%' } as const;

export const ageField = { type: 'number', label: 'Your age', default: 35, min: 18, max: 64, integer: true, suffix: 'years' } as const;
export const balanceField = { type: 'number', label: 'KiwiSaver balance now', default: 30_000, min: 0, max: 10_000_000, prefix: '$' } as const;
export const salaryField = { type: 'number', label: 'Salary before tax', default: 75_000, min: 0, max: 10_000_000, prefix: '$', suffix: 'a year' } as const;
export const contributionField = { type: 'select', label: 'Your contribution', options: CONTRIBUTION, default: '3.5' } as const;
export const employerField = { type: 'number', label: 'Employer contribution before tax', default: 3.5, min: 0, max: 30, suffix: '%', help: 'The minimum is 3.5% from 1 April 2026.' } as const;
export const returnField = { type: 'number', label: 'Return after fees and tax', default: 4.5, min: 0, max: 15, suffix: '% a year', help: 'An assumption. Financial Markets Authority projections use 2.5% conservative, 3.5% balanced, 4.5% growth and 5.5% aggressive.' } as const;
export const growthField = { type: 'number', label: 'Yearly pay growth', default: 3, min: 0, max: 15, suffix: '%', help: 'An assumption you can change.' } as const;
export const inflationField = { type: 'number', label: 'Inflation', default: 2, min: 0, max: 15, suffix: '% a year', help: 'An assumption. 2% is the middle of the Reserve Bank target range.' } as const;

/** source: ird-kiwisaver. For members aged 16 to 64 in a year when they put in `own` dollars. */
export const govtContribution = (own: number, income: number) =>
  income > RATES.kiwisaver.govtIncomeCap ? 0 : Math.min(RATES.kiwisaver.govtMax, own * RATES.kiwisaver.govtRate);

/** Yearly rate -> equivalent rate for each of `n` periods. */
export const periodRate = (yearly: number, n: number) => (1 + yearly) ** (1 / n) - 1;
/** Real yearly return once inflation is taken out. Both are percentages; the result is a fraction. */
export const realReturn = (ret: number, inflation: number) => (1 + ret / 100) / (1 + inflation / 100) - 1;

export interface Plan {
  balance: number; salary: number; years: number;
  /** Fractions, e.g. 0.035. */
  own: number; employer: number; growth: number; ret: number;
}
/** Year by year KiwiSaver projection: monthly contributions, yearly pay rise, government money at the end of each year. */
export function project({ balance, salary, years, own, employer, growth, ret }: Plan) {
  const balances = [balance];
  const totals = { own: 0, employer: 0, govt: 0 };
  const monthly = periodRate(ret, 12);
  for (let y = 0; y < years; y++) {
    const pay = salary * (1 + growth) ** y;
    const mine = pay * own;
    const boss = employerContribution(pay, employer).net;
    const govt = govtContribution(mine, pay);
    totals.own += mine;
    totals.employer += boss;
    totals.govt += govt;
    balances.push(futureValue(balances[y], (mine + boss) / 12, monthly, 12) + govt);
  }
  return { balances, end: balances[years], ...totals };
}
/** Periods until savings reach `target`. `rate` is a fraction above zero; Infinity if they never do. */
export const periodsToReach = (target: number, start: number, add: number, rate: number) =>
  start >= target ? 0 : Math.log((target * rate + add) / (start * rate + add)) / Math.log(1 + rate);

/** NZ Super from 1 April 2026. weekly gross is before tax; `net` is the fortnightly rate on code M. source: wi-super */
export const SUPER = {
  alone: { name: 'Single, living alone', gross: 647.37, net: RATES.nzSuper.alone, people: 1 },
  sharing: { name: 'Single, sharing a home', gross: 595.57, net: RATES.nzSuper.sharing, people: 1 },
  couple: { name: 'Couple, both get NZ Super', gross: 492.14, net: RATES.nzSuper.coupleEach, people: 2 },
} as const;
export const LIVING = { alone: SUPER.alone.name, sharing: SUPER.sharing.name, couple: SUPER.couple.name } as const;
export const livingField = { type: 'select', label: 'Living situation', options: LIVING, default: 'alone' } as const;
/** Weekly NZ Super after tax for the whole household. */
export const superWeekly = (living: keyof typeof SUPER) => (SUPER[living].net / 2) * SUPER[living].people;
/** Labels "0", "1", ... for yearly charts. */
export const yearLabels = (n: number, from = 0) => Array.from({ length: n + 1 }, (_, i) => String(from + i));
