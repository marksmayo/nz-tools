import { futureValue } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, duration, yearLabels, yearlyRate } from '../../lib/mortgages';
import { grow } from '../../lib/property';
import { defineTool } from '../../lib/types';

const LIMIT = 40;

export default defineTool({
  slug: 'house-deposit-saver',
  category: 'property',
  title: 'House deposit savings calculator',
  summary: 'See how long it will take to save a 5%, 10% or 20% house deposit, allowing for interest and rising house prices.',
  keywords: ['house deposit calculator nz', 'how long to save a house deposit', '20% deposit savings', 'first home deposit'],
  inputs: {
    price: dollars('House price today', 700_000, { min: 1 }),
    saved: dollars('Saved so far, including KiwiSaver', 45_000),
    monthly: dollars('Saving, including KiwiSaver', 2_200, { suffix: 'a month' }),
    rate: yearlyRate('Return on savings after tax', 2.5),
    growth: yearlyRate('House price growth', 2, { min: -10, help: 'Your guess. The deposit you need moves with the price.' }),
  },
  how: [
    'Each month we add your savings and interest, move the house price, and check whether you have reached each deposit.',
    `The search stops at ${LIMIT} years. Buying costs such as legal fees and reports come on top of the deposit.`,
    'Many banks want 20%. Some lend with 10%, usually at a higher rate, and a First Home Loan can need as little as 5% if you qualify.',
  ],
  run({ price, saved, monthly, rate, growth }) {
    const savings = (m: number) => futureValue(saved, monthly, rate / 1200, m);
    const need = (share: number, m: number) => (grow(price, growth, m / 12) * share) / 100;
    const reach = (share: number) =>
      Array.from({ length: LIMIT * 12 + 1 }, (_, m) => m).find((m) => savings(m) >= need(share, m));
    const time = (share: number) => {
      const m = reach(share);
      return m === undefined ? `Not within ${LIMIT} years` : m === 0 ? 'You have it now' : duration(m);
    };
    const years = Math.max(3, Math.ceil((reach(20) ?? LIMIT * 12) / 12));
    const labels = yearLabels(years);
    return {
      results: [
        { label: 'Time to a 20% deposit', value: time(20) },
        { label: 'Time to a 10% deposit', value: time(10) },
        { label: 'Time to a 5% deposit', value: time(5) },
        { label: '20% deposit at today’s price', value: money(price * 0.2, 0) },
      ],
      charts: [{
        type: 'line', title: 'Savings and the deposit you need', labels, xLabel: 'Years', format: 'money',
        series: [
          { name: 'Your savings', values: labels.map((_, y) => savings(y * 12)) },
          { name: '20% deposit', values: labels.map((_, y) => need(20, y * 12)) },
          { name: '10% deposit', values: labels.map((_, y) => need(10, y * 12)) },
        ],
      }],
    };
  },
});
