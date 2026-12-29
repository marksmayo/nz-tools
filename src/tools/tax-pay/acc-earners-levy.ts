import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { accLevy } from '../../lib/tax';
import { ACC_NEXT } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

const next = (income: number) => Math.min(income, ACC_NEXT.maxEarnings) * ACC_NEXT.earnersLevy;

export default defineTool({
  slug: 'acc-earners-levy',
  category: 'tax-pay',
  title: 'ACC earners’ levy calculator',
  summary: 'Work out the ACC earners’ levy taken from your pay this tax year, the maximum, and what it changes to from April 2027.',
  keywords: ['acc levy calculator', 'acc earners levy rate 2026', 'acc levy 2027', 'maximum acc levy nz'],
  inputs: {
    income: { type: 'number', label: 'Earnings before tax', default: 75_000, min: 1, max: 10_000_000, prefix: '$', suffix: 'a year', help: 'Wages or salary. Interest, dividends and rent are not levied.' },
  },
  how: [
    'The earners’ levy pays for injuries that happen outside work. For 1 April 2026 to 31 March 2027 it is 1.75% including GST, on earnings up to $156,641.',
    'From 1 April 2027 it is set at 1.83% on earnings up to $160,244.',
    'Employers take it as part of PAYE. Self-employed people get an ACC invoice instead, which also includes a work levy and a working safer levy that depend on the type of work.',
  ],
  sources: ['ird-acc', 'acc-levy-regulations'],
  run({ income }) {
    const now = accLevy(income);
    const then = next(income);
    const labels = Array.from({ length: 21 }, (_, i) => i * 10_000);
    return {
      results: [
        { label: 'Levy for 2026/27', value: money(now) },
        { label: 'Levy per week', value: money(now / 52) },
        { label: 'Levy for 2027/28 on the same pay', value: money(then) },
        { label: 'Increase next year', value: money(then - now) },
        { label: 'Earnings above the 2026/27 cap', value: money(Math.max(0, income - RATES.acc.maxEarnings)) },
        { label: 'Levy as a share of pay', value: pct((now / income) * 100) },
      ],
      charts: [{
        type: 'line', title: 'Levy by yearly earnings', labels: labels.map((n) => money(n, 0)), xLabel: 'Earnings', format: 'money',
        series: [{ name: '2026/27', values: labels.map(accLevy) }, { name: '2027/28', values: labels.map(next) }],
      }],
    };
  },
});
