import { FREQUENCY, futureValue, PER_YEAR } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, percent, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

const COMPOUND = { daily: 365, monthly: 12, quarterly: 4, annually: 1 } as const;

export default defineTool({
  slug: 'compound-interest',
  category: 'saving-investing',
  title: 'Compound interest calculator',
  summary: 'See how a lump sum and regular savings grow with compound interest, with a year by year chart of deposits and interest.',
  keywords: ['compound interest calculator nz', 'savings growth calculator', 'interest on savings', 'regular savings calculator'],
  inputs: {
    start: dollars('Starting amount', 5000),
    deposit: dollars('Regular deposit', 100),
    frequency: { type: 'select', label: 'How often you deposit', options: FREQUENCY, default: 'fortnightly' },
    rate: percent('Interest rate', 4, { max: 30, suffix: '% a year', help: 'Use the rate after tax to see what you keep.' }),
    compound: {
      type: 'select', label: 'Interest is added', default: 'monthly',
      options: { daily: 'Daily', monthly: 'Monthly', quarterly: 'Quarterly', annually: 'Once a year' },
    },
    years: whole('Time', 10, { min: 1, max: 50, suffix: 'years' }),
  },
  how: [
    'Interest is worked out on the starting amount, every deposit and all the interest already added. Deposits are made at the end of each period.',
    'The yearly rate is converted to an equivalent rate for each deposit period, so deposits earn interest from the day they go in.',
    'Tax, fees and rate changes are not included.',
  ],
  run({ start, deposit, frequency, rate, compound, years }) {
    const m = COMPOUND[compound];
    const p = PER_YEAR[frequency];
    const effective = (1 + rate / 100 / m) ** m - 1;
    const r = (1 + effective) ** (1 / p) - 1;
    const labels = yearLabels(years);
    const paidIn = labels.map((_, y) => start + deposit * p * y);
    const interest = labels.map((_, y) => futureValue(start, deposit, r, p * y) - paidIn[y]);
    return {
      results: [
        { label: 'Final balance', value: money(paidIn[years] + interest[years]) },
        { label: 'You put in', value: money(paidIn[years]) },
        { label: 'Interest earned', value: money(interest[years]) },
        { label: 'Effective annual rate', value: pct(effective * 100) },
      ],
      charts: [{
        type: 'stacked', title: 'Balance by year', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'Deposits', values: paidIn }, { name: 'Interest', values: interest }],
      }],
    };
  },
});
