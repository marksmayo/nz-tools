import { money, pct } from '../../lib/format';
import { dollars, percent, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'inflation-calculator',
  category: 'saving-investing',
  title: 'Inflation calculator',
  summary: 'See what inflation does to your money: what something will cost in future and what today\'s cash will still buy.',
  keywords: ['inflation calculator nz', 'buying power of money', 'cost of living increase', 'future value of money nz'],
  inputs: {
    amount: dollars('Amount today', 1000, { min: 1 }),
    rate: percent('Inflation rate', 2.5, { min: -5, max: 30, suffix: '% a year', help: 'Consumer prices rose 3.7% in the year to September 2026. The Reserve Bank aims for 1% to 3%.' }),
    years: whole('Years ahead', 10, { min: 1, max: 50, suffix: 'years' }),
  },
  how: [
    'Future cost = amount x (1 + inflation) for each year. Buying power is the reverse: the amount divided by the same growth.',
    'Your own inflation can differ from the official consumers price index (CPI), because it depends on what you buy. To look back at past prices with actual CPI data, use the Reserve Bank inflation calculator.',
  ],
  sources: ['stats-cpi'],
  run({ amount, rate, years }) {
    const labels = yearLabels(years);
    const factor = labels.map((_, y) => (1 + rate / 100) ** y);
    return {
      results: [
        { label: 'What it will cost then', value: money(amount * factor[years]) },
        { label: 'What your cash will still buy', value: money(amount / factor[years]) },
        { label: 'Change in buying power', value: pct((1 / factor[years] - 1) * 100, 1) },
        { label: 'Total price change', value: pct((factor[years] - 1) * 100, 1) },
      ],
      charts: [{
        type: 'line', title: 'Cost and buying power', labels, xLabel: 'Years', format: 'money',
        series: [
          { name: 'Cost of the same things', values: factor.map((f) => amount * f) },
          { name: 'Buying power of the cash', values: factor.map((f) => amount / f) },
        ],
      }],
    };
  },
});
