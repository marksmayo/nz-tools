import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'sausage-sizzle',
  category: 'food-cooking',
  title: 'Sausage sizzle fundraiser calculator',
  summary: 'See the profit from a sausage sizzle, how many you must sell to break even, and what to charge to hit your fundraising goal.',
  keywords: ['sausage sizzle fundraiser profit', 'sausage sizzle price nz', 'how many sausages for a sausage sizzle', 'fundraising calculator'],
  inputs: {
    sold: { type: 'number', label: 'Sausages you expect to sell', default: 200, min: 1, max: 10_000, integer: true },
    price: { type: 'number', label: 'Price each', default: 3, min: 0.5, max: 50, prefix: '$' },
    sausage: { type: 'number', label: 'Cost of a sausage', default: 0.8, min: 0, max: 20, prefix: '$', help: 'Estimate. Use the price from your butcher or supermarket.' },
    extras: { type: 'number', label: 'Bread, onions and sauce for each', default: 0.3, min: 0, max: 20, prefix: '$', help: 'Estimate. Replace with your own cost.' },
    fixed: { type: 'number', label: 'Fixed costs', default: 60, min: 0, max: 10_000, prefix: '$', help: 'Gas, napkins, site fee, BBQ hire.' },
    waste: { type: 'number', label: 'Spare or dropped', default: 5, min: 0, max: 50, suffix: '%' },
  },
  how: [
    'Profit is sales less the cost of the food and the fixed costs. You buy a few more than you sell to cover spares, and that waste is included in the cost of each one sold.',
    'Many fundraising sausage sizzles do not need to register as a food business, but the food still has to be safe. Check the rules for fundraising and community events with New Zealand Food Safety or your council.',
  ],
  sources: ['mpi'],
  run({ sold, price, sausage, extras, fixed, waste }) {
    const each = (sausage + extras) * (1 + waste / 100);
    const margin = price - each;
    if (margin <= 0) throw new ToolError('Each sausage costs as much as you are charging. Raise the price or cut the cost.');
    const profit = (n: number) => margin * n - fixed;
    const steps = Array.from({ length: 11 }, (_, i) => Math.round((sold * i) / 5));
    return {
      results: [
        { label: 'Profit', value: money(profit(sold)) },
        { label: 'Break even at', value: `${num(Math.ceil(Number((fixed / margin).toFixed(6))))} sold` },
        { label: 'Profit on each one', value: money(margin) },
        { label: 'Sausages to buy', value: num(Math.ceil(Number((sold * (1 + waste / 100)).toFixed(6)))) },
        { label: 'Total sales', value: money(sold * price) },
      ],
      charts: [{
        type: 'line', title: 'Profit by number sold', labels: steps.map(String), xLabel: 'Sausages sold', format: 'money',
        series: [{ name: 'Profit', values: steps.map(profit) }],
      }],
    };
  },
});
