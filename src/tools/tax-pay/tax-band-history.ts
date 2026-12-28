import { money, pct } from '../../lib/format';
import { banded, incomeTax } from '../../lib/tax';
import { defineTool } from '../../lib/types';

/** source: ird-tax-rates. 1 April 2021 to 30 July 2024. */
const OLD = [
  { upTo: 14_000, rate: 0.105 }, { upTo: 48_000, rate: 0.175 }, { upTo: 70_000, rate: 0.3 },
  { upTo: 180_000, rate: 0.33 }, { upTo: Infinity, rate: 0.39 },
];

export default defineTool({
  slug: 'tax-band-history',
  category: 'tax-pay',
  title: 'Tax cut comparison: old and new brackets',
  summary: 'Compare your income tax under the brackets before 31 July 2024 with the brackets used now, by week and by year.',
  keywords: ['tax cuts nz calculator', 'old tax brackets nz', 'tax bracket changes july 2024', 'how much did the tax cut save me'],
  inputs: {
    income: { type: 'number', label: 'Yearly income before tax', default: 75_000, min: 1, max: 10_000_000, prefix: '$' },
  },
  how: [
    'The old brackets ran from 1 April 2021 to 30 July 2024, with steps at $14,000, $48,000, $70,000 and $180,000. The current steps are $15,600, $53,500, $78,100 and $180,000. The rates themselves did not change.',
    'Both columns use full-year brackets on the same income. The wider independent earner tax credit, ACC levy changes and inflation are left out.',
  ],
  sources: ['ird-tax-rates'],
  run({ income }) {
    const before = banded(income, OLD);
    const after = incomeTax(income);
    const labels = Array.from({ length: 21 }, (_, i) => i * 10_000);
    const names = ['10.5%', '17.5%', '30%', '33%', '39%'];
    return {
      results: [
        { label: 'Tax saved a year', value: money(before - after) },
        { label: 'Tax saved a week', value: money((before - after) / 52) },
        { label: 'Tax under the old brackets', value: money(before) },
        { label: 'Tax under the current brackets', value: money(after) },
        { label: 'Average rate, old and current', value: `${pct((before / income) * 100)} and ${pct((after / income) * 100)}` },
      ],
      tables: [{
        caption: 'Where each rate starts',
        head: ['Rate', 'Old brackets', 'Current brackets'],
        rows: names.map((n, i) => [n, ['$0', '$14,000', '$48,000', '$70,000', '$180,000'][i], ['$0', '$15,600', '$53,500', '$78,100', '$180,000'][i]]),
      }],
      charts: [{
        type: 'line', title: 'Yearly saving by income', labels: labels.map((n) => money(n, 0)), xLabel: 'Income', format: 'money',
        series: [{ name: 'Saving', values: labels.map((n) => banded(n, OLD) - incomeTax(n)) }],
      }],
    };
  },
});
