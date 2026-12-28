import { money } from '../../lib/format';
import { dollars, wholeYears, yearLabels, yearlyRate } from '../../lib/mortgages';
import { grow } from '../../lib/property';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'house-price-growth',
  category: 'property',
  title: 'Future house value calculator',
  summary: 'Project what a house could be worth in the years ahead at low, middle and high growth rates, before and after inflation.',
  keywords: ['house price growth calculator nz', 'future house value', 'house value in 10 years', 'property value projection'],
  inputs: {
    value: dollars('Value today', 780_000, { min: 1 }),
    years: wholeYears('Years ahead', 10),
    low: yearlyRate('Low growth', 1, { min: -10 }),
    middle: yearlyRate('Middle growth', 3, { min: -10, help: 'All three rates are guesses to try out, not forecasts.' }),
    high: yearlyRate('High growth', 5, { min: -10 }),
    inflation: yearlyRate('Inflation', 2, { help: '2% is the middle of the Reserve Bank’s target range of 1% to 3%.' }),
  },
  how: [
    'Growth compounds: each year’s rise is worked out on the value the year before.',
    'The buying power figure removes inflation, so you can compare it with today’s prices. Real prices move in jumps and sometimes fall for years at a time, so use the range and not one line.',
  ],
  run({ value, years, low, middle, high, inflation }) {
    const labels = yearLabels(years);
    const line = (name: string, rate: number) => ({ name, values: labels.map((_, y) => grow(value, rate, y)) });
    const mid = grow(value, middle, years);
    return {
      results: [
        { label: 'Value at middle growth', value: money(mid, 0) },
        { label: 'Value at low growth', value: money(grow(value, low, years), 0) },
        { label: 'Value at high growth', value: money(grow(value, high, years), 0) },
        { label: 'Change at middle growth', value: money(mid - value, 0) },
        { label: 'Middle value in today’s buying power', value: money(grow(mid, inflation, -years), 0) },
      ],
      charts: [{
        type: 'line', title: 'Projected value', labels, xLabel: 'Years', format: 'money',
        series: [line('Low', low), line('Middle', middle), line('High', high)],
      }],
    };
  },
});
