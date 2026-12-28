import { RATES } from '../data/rates';
import { money, plural } from './format';
import { esctRate, incomeTax } from './tax';

/** Keys keep a decimal place so that browsers list them in this order. */
export const KIWISAVER = {
  '0.0': 'None', '3.0': '3%', '3.5': '3.5%', '4.0': '4%', '6.0': '6%', '8.0': '8%', '10.0': '10%',
} as const;
export const PERIODS = { annual: 1, monthly: 12, fortnightly: 26, weekly: 52 } as const;
export const PERIOD_NAMES = { annual: 'Year', monthly: 'Month', fortnightly: 'Fortnight', weekly: 'Week' } as const;
export const PAYDAYS = { weekly: 'Week', fortnightly: 'Fortnight', monthly: 'Month' } as const;

export const kiwisaverField = { type: 'select', label: 'KiwiSaver contribution', options: KIWISAVER, default: '3.5' } as const;
export const loanField = { type: 'checkbox', label: 'I have a student loan', default: false } as const;
export const salaryField = { type: 'number', label: 'Salary before tax', default: 75_000, min: 1, max: 10_000_000, prefix: '$', suffix: 'a year' } as const;
export const payOptions = (kiwisaver: string, hasStudentLoan: boolean) => ({ kiwisaver: Number(kiwisaver) / 100, hasStudentLoan });

/** Secondary codes line up with the income tax bands, based on total income from all sources. */
export const SECONDARY = RATES.incomeTax.map((band, i) => ({ code: ['SB', 'S', 'SH', 'ST', 'SA'][i], ...band }));
export const secondary = (total: number) => SECONDARY.find((b) => total <= b.upTo) as (typeof SECONDARY)[number];

/** Independent earner tax credit from 31 July 2024. source: budget-ietc, ird-ietc */
export const IETC = { from: 24_000, max: 520, abateFrom: 66_000, abatement: 0.13, to: 70_000 };
export const ietc = (income: number) =>
  income < IETC.from ? 0 : Math.max(0, IETC.max - Math.max(0, income - IETC.abateFrom) * IETC.abatement);

/** source: acc-levy-regulations, 1 April 2027 to 31 March 2028 */
export const ACC_NEXT = { earnersLevy: 0.0183, maxEarnings: 160_244 };

/** Employer KiwiSaver contribution before and after employer superannuation contribution tax. rate is a fraction. */
export function employerContribution(salary: number, rate: number, lastYearSalary = salary) {
  const gross = salary * rate;
  const taxRate = esctRate(lastYearSalary * (1 + rate));
  return { gross, taxRate, tax: gross * taxRate, net: gross * (1 - taxRate) };
}
/** Tax due on extra income that sits on top of other income. */
export const taxOnTop = (base: number, extra: number) => incomeTax(base + extra) - incomeTax(base);

/** Positive means money owed to Inland Revenue. */
export const settle = (owed: number) =>
  Math.abs(owed) < 0.005 ? 'Nothing to pay or refund' : owed > 0 ? `${money(owed)} to pay` : `${money(-owed)} refund`;

/** Whole months -> "7 years 4 months". */
export const duration = (months: number) => {
  const y = Math.floor(months / 12);
  const m = months % 12;
  return y === 0 ? plural(m, 'month') : m === 0 ? plural(y, 'year') : `${plural(y, 'year')} ${plural(m, 'month')}`;
};
/** Round part periods up, ignoring floating point noise. */
export const wholeUp = (n: number) => Math.ceil(n - 1e-9);
