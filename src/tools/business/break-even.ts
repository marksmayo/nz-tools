import { money, num, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'break-even',
  category: 'business',
  title: 'Break-even calculator',
  summary: 'Find how many sales you need each month to cover your costs, with a chart showing where sales overtake costs.',
  keywords: ['break even calculator nz', 'break even point', 'how many sales to break even', 'small business costs'],
  inputs: {
    fixed: { type: 'number', label: 'Fixed costs a month', default: 6_000, min: 0, max: 100_000_000, prefix: '$', help: 'Rent, wages, insurance and loan payments: costs that do not change with sales.' },
    price: { type: 'number', label: 'Price of one sale, before GST', default: 50, min: 0.01, max: 100_000_000, prefix: '$' },
    variable: { type: 'number', label: 'Cost of making one sale, before GST', default: 20, min: 0, max: 100_000_000, prefix: '$', help: 'Stock, packaging, freight and card fees.' },
    expected: { type: 'number', label: 'Sales you expect a month', default: 260, min: 1, max: 100_000_000, integer: true },
  },
  how: [
    'Each sale leaves its price less its own cost to go towards fixed costs. Break-even is fixed costs divided by that amount, rounded up to a whole sale.',
    'Leave GST out of every figure if you are registered. Include a fair wage for yourself in fixed costs, or break-even will look easier than it is.',
  ],
  run({ fixed, price, variable, expected }) {
    const each = price - variable;
    if (each <= 0) throw new ToolError('You lose money on every sale at this price. Raise the price or lower the cost of each sale.');
    const units = Math.ceil(fixed / each - 1e-9);
    const step = Math.ceil((Math.max(units, expected) * 1.5) / 10);
    const at = Array.from({ length: 11 }, (_, i) => i * step);
    return {
      results: [
        { label: 'Sales needed a month', value: num(units) },
        { label: 'Income needed a month', value: money(units * price) },
        { label: 'Sales needed each day, 21 trading days', value: num(Math.ceil(units / 21)) },
        { label: 'Profit at the sales you expect', value: money(expected * each - fixed) },
        { label: 'Room before you lose money', value: pct(((expected - fixed / each) / expected) * 100, 1) },
      ],
      charts: [{
        type: 'line', title: 'Income and costs by number of sales', labels: at.map((n) => num(n)), xLabel: 'Sales a month', format: 'money',
        series: [{ name: 'Income', values: at.map((n) => n * price) }, { name: 'Total costs', values: at.map((n) => fixed + n * variable) }],
      }],
    };
  },
});
