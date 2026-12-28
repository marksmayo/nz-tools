import { periodsToRepay } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { inflationField, realReturn } from '../../lib/kiwisaver-retirement';
import { duration } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'four-percent-rule',
  category: 'kiwisaver-retirement',
  title: 'Safe withdrawal rate calculator (4% rule)',
  summary: 'See the yearly and weekly income a nest egg gives at withdrawal rates from 3% to 6%, and how long it lasts.',
  keywords: ['4 percent rule nz', 'safe withdrawal rate calculator', 'income from nest egg', 'how much can i withdraw in retirement'],
  inputs: {
    savings: { type: 'number', label: 'Nest egg', default: 500_000, min: 1, max: 1_000_000_000, prefix: '$' },
    rate: { type: 'number', label: 'Withdrawal rate', default: 4, min: 0.5, max: 20, suffix: '%', help: 'Of your starting balance, then rising with inflation.' },
    target: { type: 'number', label: 'Weekly income you want', default: 600, min: 1, max: 100_000, prefix: '$', suffix: 'a week' },
    ret: { type: 'number', label: 'Return after fees and tax', default: 3.5, min: 0, max: 15, suffix: '% a year', help: 'An assumption.' },
    inflation: inflationField,
  },
  how: [
    'You take a percentage of your starting savings in the first year, then the same amount plus inflation each year after. How long it lasts is worked out at a steady return, with one withdrawal at the end of each year.',
    'The 4% rule comes from research on 30-year retirements using past returns in the United States. It is a rule of thumb. New Zealand fees, tax and returns are different, and many local planners suggest thinking in ranges.',
    'NZ Super comes on top. Some people take more in their 60s and 70s, while they are active, and less later.',
  ],
  sources: ['sorted', 'fma-kiwisaver-projections'],
  run({ savings, rate, target, ret, inflation }) {
    const real = realReturn(ret, inflation);
    const lasts = (p: number) => {
      const years = periodsToRepay(savings, real, (savings * p) / 100);
      return years === Infinity ? 'Indefinitely' : duration(Math.floor(years * 12 + 1e-9));
    };
    const year = (savings * rate) / 100;
    const rates = [3, 3.5, 4, 4.5, 5, 6];
    return {
      results: [
        { label: 'Income a year', value: money(year) },
        { label: 'Income a week', value: money(year / 52) },
        { label: 'Lasts about', value: lasts(rate) },
        { label: 'Nest egg for the income you want', value: money((target * 52 * 100) / rate, 0) },
      ],
      tables: [{
        caption: 'Other withdrawal rates',
        head: ['Rate', 'A year', 'A week', 'Lasts about'],
        rows: rates.map((p) => [pct(p), money((savings * p) / 100, 0), money((savings * p) / 5200), lasts(p)]),
      }],
      charts: [{
        type: 'bar', title: 'Weekly income by withdrawal rate', labels: rates.map((p) => pct(p)), xLabel: 'Withdrawal rate', format: 'money',
        series: [{ name: 'Income a week', values: rates.map((p) => (savings * p) / 5200) }],
      }],
    };
  },
});
