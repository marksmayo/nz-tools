import { futureValue, perPeriod } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'spending-cut-impact',
  category: 'household-budget',
  title: 'Small savings add up',
  summary: 'See what cutting a small amount from your weekly spending is worth after 1, 5 and 10 years if you save or invest it.',
  keywords: ['small savings add up', 'save $20 a week', 'cut spending calculator', 'weekly savings calculator nz'],
  inputs: {
    cut: dollars('Cut from your spending', 20, { min: 0.01, max: 100_000, suffix: 'a week' }),
    growth: percent('Return after tax', 4, { max: 20, suffix: '% a year', help: 'About 2% to 3% for a savings account. Higher returns come with more risk.' }),
  },
  how: [
    'The weekly amount goes in at the end of each week and grows at the yearly return you enter.',
    'It only works if the money moves. Set up an automatic payment on payday for the amount you cut.',
    'Returns are a guess. Inflation will reduce what the final amount can buy.',
  ],
  run({ cut, growth }) {
    const r = perPeriod(growth, 52);
    const labels = yearLabels(10);
    const value = labels.map((_, y) => futureValue(0, cut, r, y * 52));
    const saved = labels.map((_, y) => cut * 52 * y);
    return {
      results: [
        { label: 'After 10 years', value: money(value[10], 0) },
        { label: 'After 5 years', value: money(value[5], 0) },
        { label: 'After 1 year', value: money(value[1]) },
        { label: 'Of the 10-year total, growth is', value: money(value[10] - saved[10], 0) },
      ],
      charts: [{
        type: 'line', title: 'Value over 10 years', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'With growth', values: value }, { name: 'Money put in', values: saved }],
      }],
    };
  },
});
