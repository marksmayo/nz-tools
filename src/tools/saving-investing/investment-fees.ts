import { futureValue } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'investment-fees',
  category: 'saving-investing',
  title: 'Investment fee comparison',
  summary: 'Compare two funds with the same return but different fees, and see how much the dearer fund costs you over the years.',
  keywords: ['investment fees calculator', 'managed fund fees nz', 'fund fee comparison', 'low fee funds'],
  inputs: {
    start: dollars('Already invested', 20_000),
    monthly: dollars('Invest each month', 200),
    growth: percent('Return before fees', 6, { max: 20, suffix: '% a year' }),
    years: whole('Time', 20, { min: 1, max: 50, suffix: 'years' }),
    feeA: percent('Fund A: yearly fee', 0.3, { max: 5, suffix: '% of balance' }),
    fixedA: dollars('Fund A: membership fee', 0, { max: 1000, suffix: 'a year' }),
    feeB: percent('Fund B: yearly fee', 1.1, { max: 5, suffix: '% of balance' }),
    fixedB: dollars('Fund B: membership fee', 0, { max: 1000, suffix: 'a year' }),
  },
  how: [
    'Both funds earn the same return before fees. The percentage fee comes off the yearly return and the membership fee comes out of your account each month.',
    'Tax is left out because it hits both funds in much the same way. A dearer fund is only worth it if it earns enough extra to cover the gap, which cannot be known in advance.',
  ],
  run({ start, monthly, growth, years, feeA, fixedA, feeB, fixedB }) {
    const labels = yearLabels(years);
    const grow = (fee: number, fixed: number) => {
      const r = (1 + (growth - fee) / 100) ** (1 / 12) - 1;
      return labels.map((_, y) => Math.max(0, futureValue(start, monthly - fixed / 12, r, y * 12)));
    };
    const [a, b] = [grow(feeA, fixedA), grow(feeB, fixedB)];
    const gap = a[years] - b[years];
    const base = grow(0, 0)[years];
    return {
      results: [
        { label: 'Difference at the end', value: money(Math.abs(gap), 0) },
        { label: 'Fund with more left', value: Math.abs(gap) < 0.5 ? 'About the same' : gap > 0 ? 'Fund A' : 'Fund B' },
        { label: 'Fund A balance', value: money(a[years], 0) },
        { label: 'Fund B balance', value: money(b[years], 0) },
        { label: 'Fund A fees cost you', value: money(base - a[years], 0) },
        { label: 'Fund B fees cost you', value: money(base - b[years], 0) },
      ],
      charts: [{
        type: 'line', title: 'Balance after fees', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'Fund A', values: a }, { name: 'Fund B', values: b }],
      }],
    };
  },
});
