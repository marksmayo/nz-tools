import { money, num, pct } from '../../lib/format';
import { cheaper } from '../../lib/household-budget';
import { dollars } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

/** [kind of measure, how many base amounts (100 g, 100 ml, 1 item) in one unit] */
const UNITS = { g: ['100 g', 0.01], kg: ['100 g', 10], ml: ['100 ml', 0.01], l: ['100 ml', 10], each: ['item', 1] } as const;
const OPTIONS = { g: 'grams', kg: 'kilograms', ml: 'millilitres', l: 'litres', each: 'items (rolls, eggs, tablets)' } as const;
const size = (label: string, value: number) =>
  ({ type: 'number', label, default: value, min: 0.001, max: 100_000 }) as const;

/** Tiny prices need more than two decimals to show a difference: 0.75c, not $0.01. */
const each = (price: number) => (price < 0.1 ? `${num(price * 100, 3)}c` : money(price));

export default defineTool({
  slug: 'unit-price',
  category: 'household-budget',
  title: 'Unit price comparison',
  summary: 'Compare two packs of different sizes by price per 100 g, 100 ml or item to find out which is really cheaper.',
  keywords: ['unit price calculator', 'price per 100g', 'price per kg calculator nz', 'which pack is cheaper'],
  inputs: {
    priceA: dollars('Pack A: price', 6.5, { min: 0.01, max: 100_000 }),
    sizeA: size('Pack A: size', 500),
    unitA: { type: 'select', label: 'Pack A: measured in', options: OPTIONS, default: 'g' },
    priceB: dollars('Pack B: price', 11.9, { min: 0.01, max: 100_000 }),
    sizeB: size('Pack B: size', 1),
    unitB: { type: 'select', label: 'Pack B: measured in', options: OPTIONS, default: 'kg' },
  },
  how: [
    'Unit price = price / size, turned into the same measure for both packs. Kilograms and grams can be compared, as can litres and millilitres.',
    'For a multipack, enter the total size: six 330 ml cans is 1,980 ml.',
    'A bigger pack only saves money if you use it all. Watch for concentrates too, where the price per wash or serve matters more.',
  ],
  run({ priceA, sizeA, unitA, priceB, sizeB, unitB }) {
    const [kindA, perA] = UNITS[unitA];
    const [kindB, perB] = UNITS[unitB];
    if (kindA !== kindB) throw new ToolError('Use matching measures: weight with weight, volume with volume, or items with items.');
    const a = priceA / (sizeA * perA);
    const b = priceB / (sizeB * perB);
    return {
      results: [
        { label: 'Better value', value: cheaper(a, b, 'Pack A', 'Pack B') },
        { label: 'Pack A unit price', value: `${each(a)} per ${kindA}` },
        { label: 'Pack B unit price', value: `${each(b)} per ${kindA}` },
        { label: 'Saving on the same amount', value: pct((Math.abs(a - b) / Math.max(a, b)) * 100, 1) },
      ],
    };
  },
});
