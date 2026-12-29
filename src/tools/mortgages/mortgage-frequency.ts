import { amortise, payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, duration, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-frequency',
  category: 'mortgages',
  title: 'Fortnightly vs monthly mortgage payments',
  summary: 'Find out what you save by paying half your monthly mortgage repayment every fortnight instead of once a month.',
  keywords: ['fortnightly vs monthly mortgage', 'mortgage payments fortnightly nz', 'half monthly mortgage payment', 'pay mortgage fortnightly'],
  inputs: {
    loan: dollars('Loan balance', 600_000, { min: 1 }),
    rate: yearlyRate('Interest rate', 5.5),
    years: wholeYears('Years left', 30),
  },
  how: [
    'There are 26 fortnights in a year but only 24 half-months. Paying half the monthly amount each fortnight sneaks in one extra monthly repayment a year, and that is where nearly all the saving comes from.',
    'If your bank instead resets the fortnightly amount so the loan still runs the full term, the saving is small. The table shows both, so ask your bank which one it is offering.',
  ],
  run({ loan, rate, years }) {
    const monthlyPay = payment(loan, rate / 1200, years * 12);
    const r = rate / 2600;
    const monthly = amortise(loan, rate / 1200, monthlyPay);
    const half = amortise(loan, r, monthlyPay / 2);
    const resetPay = payment(loan, r, years * 26);
    const reset = amortise(loan, r, resetPay);
    const row = (name: string, pay: number, perYear: number, a: typeof monthly) =>
      [name, money(pay), money(pay * perYear, 0), money(a.interest, 0), duration((a.periods * 12) / perYear)];
    return {
      results: [
        { label: 'Interest saved', value: money(monthly.interest - half.interest, 0) },
        { label: 'Time saved', value: duration(monthly.periods - (half.periods * 12) / 26) },
        { label: 'Pay each fortnight', value: money(monthlyPay / 2) },
        { label: 'Extra paid each year', value: money(monthlyPay) },
      ],
      tables: [{
        caption: 'Three ways to pay the same loan',
        head: ['How you pay', 'Each payment', 'Paid a year', 'Total interest', 'Time to clear'],
        rows: [
          row('Monthly', monthlyPay, 12, monthly),
          row('Half the monthly amount each fortnight', monthlyPay / 2, 26, half),
          row('Fortnightly, set to the same term', resetPay, 26, reset),
        ],
      }],
    };
  },
});
