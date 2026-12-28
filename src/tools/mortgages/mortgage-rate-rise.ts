import { FREQUENCY, payment, PER_YEAR } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, percent, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-rate-rise',
  category: 'mortgages',
  title: 'What if mortgage rates rise?',
  summary: 'See how your mortgage repayment changes as rates rise, in half-percent steps, so you can plan before you refix.',
  keywords: ['mortgage rate rise calculator', 'what if interest rates go up', 'mortgage stress test nz', 'interest rate increase repayments'],
  inputs: {
    loan: dollars('Loan balance', 550_000, { min: 1 }),
    rate: yearlyRate('Your rate now', 4.99),
    years: wholeYears('Years left', 28),
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'fortnightly' },
    rise: percent('Rise to test', 1, { min: 0.1, max: 10, suffix: 'percentage points' }),
  },
  how: [
    'The repayment is recalculated at each higher rate with the same balance and years left. The chart runs from your rate now to 3 percentage points above it.',
    'If your rate is fixed, nothing changes until the fixed term ends. By then your balance will be a little lower.',
  ],
  run({ loan, rate, years, frequency, rise }) {
    const perYear = PER_YEAR[frequency];
    const at = (points: number) => payment(loan, (rate + points) / 100 / perYear, years * perYear);
    const steps = [0, 0.5, 1, 1.5, 2, 2.5, 3];
    const extra = at(rise) - at(0);
    return {
      results: [
        { label: 'Repayment after the rise', value: money(at(rise)) },
        { label: 'Repayment now', value: money(at(0)) },
        { label: 'Extra each repayment', value: money(extra) },
        { label: 'Extra a year', value: money(extra * perYear, 0) },
      ],
      charts: [{
        type: 'bar', title: `${FREQUENCY[frequency]} repayment by interest rate`, xLabel: 'Interest rate', format: 'money',
        labels: steps.map((s) => pct(rate + s)), series: [{ name: 'Repayment', values: steps.map(at) }],
      }],
    };
  },
});
