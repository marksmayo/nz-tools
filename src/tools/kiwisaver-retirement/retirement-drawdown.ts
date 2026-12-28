import { balanceAfter, periodsToRepay } from '../../lib/finance';
import { money, num } from '../../lib/format';
import { inflationField, periodRate, realReturn } from '../../lib/kiwisaver-retirement';
import { duration } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

const YEARS = 40;

export default defineTool({
  slug: 'retirement-drawdown',
  category: 'kiwisaver-retirement',
  title: 'How long will my retirement savings last?',
  summary: 'Find out how many years your savings last if you draw a weekly amount that rises with inflation, with a chart.',
  keywords: ['how long will my money last in retirement', 'retirement drawdown calculator nz', 'kiwisaver withdrawals after 65', 'retirement income calculator'],
  inputs: {
    savings: { type: 'number', label: 'Savings at the start', default: 300_000, min: 1, max: 100_000_000, prefix: '$' },
    weekly: { type: 'number', label: 'You take out', default: 350, min: 1, max: 100_000, prefix: '$', suffix: 'a week', help: 'On top of NZ Super, in today’s dollars.' },
    age: { type: 'number', label: 'Age when you start', default: 65, min: 40, max: 100, integer: true, suffix: 'years' },
    ret: { type: 'number', label: 'Return after fees and tax', default: 3.5, min: 0, max: 15, suffix: '% a year', help: 'An assumption. Use a lower rate to be cautious.' },
    inflation: inflationField,
  },
  how: [
    'Withdrawals rise with inflation each year, so they keep the same buying power. The maths is done in today’s dollars with the return left after inflation, one month at a time.',
    'A steady return hides a real risk: a market fall in the first few years, while you are taking money out, can shorten the time a lot. Try a return 1 or 2 points lower to see how sensitive your plan is.',
  ],
  sources: ['fma-kiwisaver-projections', 'sorted'],
  run({ savings, weekly, age, ret, inflation }) {
    const rate = periodRate(realReturn(ret, inflation), 12);
    const pay = (weekly * 52) / 12;
    const months = periodsToRepay(savings, rate, pay);
    const forever = months === Infinity;
    const labels = Array.from({ length: YEARS + 1 }, (_, i) => i);
    const left = (y: number) => Math.max(0, balanceAfter(savings, rate, pay, y * 12));
    return {
      results: [
        { label: 'Savings last', value: forever ? 'Indefinitely' : duration(Math.floor(months + 1e-9)) },
        { label: 'Money runs out at age', value: forever ? 'Never at this rate' : num(Math.floor(age + months / 12 + 1e-9)) },
        { label: 'Taken out in the first year', value: money(weekly * 52) },
        { label: 'Left after 10 years, in today’s dollars', value: money(left(10), 0) },
        { label: 'Left after 20 years, in today’s dollars', value: money(left(20), 0) },
        { label: 'Weekly amount that never runs down savings', value: money(Math.max(0, (savings * rate * 12) / 52)) },
      ],
      charts: [{
        type: 'line', title: 'Savings left, in today’s dollars', labels: labels.map((y) => String(age + y)), xLabel: 'Age', format: 'money',
        series: [{ name: 'Savings', values: labels.map(left) }],
      }],
    };
  },
});
