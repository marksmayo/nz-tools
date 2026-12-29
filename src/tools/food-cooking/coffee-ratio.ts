import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const METHODS = {
  plunger: 'Plunger (1:15)', filter: 'Pour over or filter (1:16)', aeropress: 'AeroPress (1:14)', moka: 'Stovetop moka pot (1:8)',
  espresso: 'Espresso (1:2)', cold: 'Cold brew concentrate (1:8)', custom: 'My own ratio',
} as const;
const RATIO = { plunger: 15, filter: 16, aeropress: 14, moka: 8, espresso: 2, cold: 8 } as const;

export default defineTool({
  slug: 'coffee-ratio',
  category: 'food-cooking',
  title: 'Coffee brew ratio calculator',
  summary: 'Grams of coffee for a plunger, pour over, AeroPress, moka pot or espresso, and what each cup at home really costs.',
  keywords: ['coffee to water ratio', 'how much coffee for a plunger', 'coffee grams per cup', 'cost of coffee at home nz'],
  inputs: {
    method: { type: 'select', label: 'Brew method', options: METHODS, default: 'plunger' },
    ratio: { type: 'number', label: 'Water per gram of coffee', default: 15, min: 1, max: 30, suffix: 'ml', showIf: { field: 'method', in: ['custom'] } },
    cups: { type: 'number', label: 'Cups', default: 2, min: 1, max: 100, integer: true },
    ml: { type: 'number', label: 'Water per cup', default: 250, min: 20, max: 1_000, suffix: 'ml', showIf: { field: 'method', in: ['plunger', 'filter', 'aeropress', 'moka', 'cold', 'custom'] } },
    shot: { type: 'number', label: 'Espresso in each cup', default: 36, min: 10, max: 200, suffix: 'ml', help: 'About 36 ml for a double shot.', showIf: { field: 'method', in: ['espresso'] } },
    price: { type: 'number', label: 'Price of a bag', default: 16, min: 0, max: 500, prefix: '$', help: 'Estimate. Replace with your own.' },
    bag: { type: 'number', label: 'Bag size', default: 200, min: 50, max: 5_000, suffix: 'g' },
  },
  how: [
    'Coffee is the total water divided by the ratio. A ratio of 1:15 means 15 ml of water for each gram of coffee. Use fewer ml per gram for a stronger cup.',
    'A level tablespoon of ground coffee is taken as about 5 g, which varies with the grind. Ratios are common starting points, so adjust them to taste.',
  ],
  run({ method, ratio, cups, ml, shot, price, bag }) {
    const water = cups * (method === 'espresso' ? shot : ml);
    const grams = water / (method === 'custom' ? ratio : RATIO[method]);
    const each = grams / cups;
    return {
      results: [
        { label: 'Coffee', value: `${num(grams, 1)} g` },
        { label: 'Level tablespoons, about', value: num(grams / 5, 1) },
        { label: 'Water', value: `${num(water, 0)} ml` },
        { label: 'Cost per cup', value: money((each / bag) * price) },
        { label: 'Cups from a bag', value: num(Math.floor(Number((bag / each).toFixed(6)))) },
      ],
    };
  },
});
