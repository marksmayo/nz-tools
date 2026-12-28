import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'milk-solids-income',
  category: 'farm-garden',
  title: 'Milk solids income calculator',
  summary: 'Turn milk solids and the forecast payout into farm income, and see what each dollar of payout does to your surplus.',
  keywords: ['milk solids payout calculator', 'fonterra payout 2026/27', 'dairy farm income nz', 'kgms per cow'],
  inputs: {
    cows: { type: 'number', label: 'Cows milked', default: 400, min: 1, max: 100_000, integer: true },
    solids: { type: 'number', label: 'Milk solids per cow', default: 390, min: 50, max: 1000, suffix: 'kgMS a season' },
    price: { type: 'number', label: 'Milk price', default: 10.1, min: 0, max: 30, prefix: '$', suffix: 'per kgMS', help: 'Fonterra’s 2026/27 midpoint forecast in December 2026 was $10.10, with a range of $9.60 to $10.60.' },
    costs: { type: 'number', label: 'Farm working expenses', default: 5.5, min: 0, max: 30, prefix: '$', suffix: 'per kgMS', help: 'An estimate to replace with your own accounts.' },
    interest: { type: 'number', label: 'Interest, rent and other costs', default: 250_000, min: 0, max: 100_000_000, prefix: '$', suffix: 'a year' },
  },
  how: [
    'Income is cows times milk solids per cow times the milk price. Farm working expenses and your fixed costs are then taken off.',
    'The surplus is before tax, drawings, debt repayments, stock income and dividends. A forecast is not a guarantee, and the final price is set after the season ends.',
  ],
  sources: ['fonterra-price'],
  run({ cows, solids, price, costs, interest }) {
    const kg = cows * solids;
    const surplus = (p: number) => kg * (p - costs) - interest;
    const prices = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map((d) => Math.max(0, price + d));
    return {
      results: [
        { label: 'Milk income', value: money(kg * price, 0) },
        { label: 'Milk solids', value: `${num(kg, 0)} kgMS` },
        { label: 'Surplus before tax', value: money(surplus(price), 0) },
        { label: 'Break-even milk price', value: `${money(costs + interest / kg)} per kgMS` },
        { label: 'Effect of a 10 cent change', value: money(kg * 0.1, 0) },
      ],
      charts: [{ type: 'bar', title: 'Surplus at different milk prices', labels: prices.map((p) => money(p)), xLabel: 'Price per kgMS', format: 'money', series: [{ name: 'Surplus before tax', values: prices.map(surplus) }] }],
    };
  },
});
