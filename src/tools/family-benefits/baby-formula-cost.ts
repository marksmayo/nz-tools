import { fixed, money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'baby-formula-cost',
  category: 'family-benefits',
  title: 'Baby formula cost calculator',
  summary: 'Work out how many tins of formula you need each month, how long a tin lasts, and the weekly cost.',
  keywords: ['baby formula cost nz', 'how long does a tin of formula last', 'formula cost per month', 'infant formula price'],
  inputs: {
    bottles: { type: 'number', label: 'Bottles a day', default: 6, min: 0.5, max: 20 },
    size: { type: 'number', label: 'Water in each bottle', default: 150, min: 10, max: 500, suffix: 'mL' },
    scoop: { type: 'number', label: 'Powder in one scoop', default: 8.7, min: 0.1, max: 100, suffix: 'g', help: 'From the label on your tin. Brands differ.' },
    water: { type: 'number', label: 'Water for one scoop', default: 50, min: 1, max: 500, suffix: 'mL', help: 'From the label on your tin.' },
    tin: { type: 'number', label: 'Tin size', default: 900, min: 100, max: 5000, suffix: 'g' },
    price: { type: 'number', label: 'Price of a tin', default: 32, min: 0, max: 500, prefix: '$' },
  },
  how: [
    'Powder a day = bottles x (water in each bottle / water per scoop) x grams per scoop. Months are counted as 365 / 12 days.',
    'This is a shopping estimate, not feeding advice. Always mix formula exactly as the label says: do not add extra water to make it last. Talk to your midwife, Plunket nurse or doctor about how much your baby needs, and to Work and Income if you cannot afford it.',
  ],
  sources: ['health-nz'],
  run({ bottles, size, scoop, water, tin, price }) {
    const grams = bottles * (size / water) * scoop;
    const cost = (grams / tin) * price;
    return {
      results: [
        { label: 'Weekly cost', value: money(cost * 7) },
        { label: 'Tins a month', value: fixed((grams * 365) / 12 / tin, 1) },
        { label: 'One tin lasts', value: `${fixed(tin / grams, 1)} days` },
        { label: 'Monthly cost', value: money((cost * 365) / 12) },
        { label: 'Cost of each bottle', value: money(cost / bottles) },
        { label: 'Powder used a day', value: `${fixed(grams, 0)} g` },
      ],
    };
  },
});
