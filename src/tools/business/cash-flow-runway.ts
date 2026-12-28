import { money, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const LIMIT = 60;

export default defineTool({
  slug: 'cash-flow-runway',
  category: 'business',
  title: 'Cash runway calculator',
  summary: 'See how many months your cash will last as sales and costs change, the lowest point it reaches and a month by month chart.',
  keywords: ['cash runway calculator', 'cash flow forecast nz', 'how long will my cash last', 'burn rate small business'],
  inputs: {
    cash: { type: 'number', label: 'Cash in the bank now', default: 40_000, min: 0, max: 1_000_000_000, prefix: '$' },
    income: { type: 'number', label: 'Money coming in each month', default: 12_000, min: 0, max: 1_000_000_000, prefix: '$' },
    costs: { type: 'number', label: 'Money going out each month', default: 18_000, min: 0, max: 1_000_000_000, prefix: '$', help: 'Include tax, GST, loan payments and what you draw.' },
    growth: { type: 'number', label: 'Income growth each month', default: 3, min: -50, max: 50, suffix: '%' },
    costGrowth: { type: 'number', label: 'Cost growth each month', default: 0, min: -20, max: 20, suffix: '%' },
  },
  how: [
    'Each month adds income and takes off costs, then both grow by the rates you enter. Cash has run out in the first month that ends below zero. The forecast stops there or at 60 months.',
    'Real cash is lumpy: GST, provisional tax and December are the usual pinch points. Talk to your bank or accountant while there are still several months left.',
  ],
  run({ cash, income, costs, growth, costGrowth }) {
    const balances = [cash];
    let [left, inflow, outflow] = [cash, income, costs];
    while (left >= 0 && balances.length <= LIMIT) {
      left += inflow - outflow;
      balances.push(left);
      inflow *= 1 + growth / 100;
      outflow *= 1 + costGrowth / 100;
    }
    const months = balances.length - 2;
    const out = left < 0;
    const lowest = Math.min(...balances);
    return {
      results: [
        { label: 'Your cash lasts', value: out ? plural(months, 'full month') : 'At least 60 months' },
        { label: 'First month, in minus out', value: money(income - costs, 0) },
        { label: 'Lowest balance', value: `${money(lowest, 0)} at month ${balances.indexOf(lowest)}` },
        { label: 'Extra needed to stay above zero', value: money(Math.max(0, -lowest), 0) },
      ],
      charts: [{
        type: 'line', title: 'Cash at the end of each month', labels: balances.map((_, i) => String(i)), xLabel: 'Months from now', format: 'money',
        series: [{ name: 'Cash', values: balances }],
      }],
      notes: out ? ['The extra needed is only up to the month cash runs out. If income still trails costs then, you will need more.'] : [],
    };
  },
});
