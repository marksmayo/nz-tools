import { num, pct, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const SIZES = { s4: 'Size 4 (pullet)', s5: 'Size 5', s6: 'Size 6', s7: 'Size 7', s8: 'Size 8 (jumbo)' } as const;
/** Minimum grams in the shell. source: eggs */
const MIN = { s4: 35, s5: 44, s6: 53, s7: 62, s8: 68 } as const;

export default defineTool({
  slug: 'egg-size',
  category: 'food-cooking',
  title: 'Egg size substitution calculator',
  summary: 'Swap New Zealand egg sizes 4 to 8 in a recipe, and see how many grams of beaten egg you need to be exact.',
  keywords: ['egg sizes nz', 'size 6 vs size 7 eggs', 'nz egg size in grams', 'large egg equivalent nz'],
  inputs: {
    eggs: { type: 'number', label: 'Eggs in the recipe', default: 4, min: 1, max: 200, integer: true },
    from: { type: 'select', label: 'Recipe size', options: SIZES, default: 's7', help: 'Most NZ recipes that do not say mean size 6 or 7.' },
    to: { type: 'select', label: 'Eggs you have', options: SIZES, default: 's6' },
  },
  how: [
    'New Zealand egg sizes are set by minimum weight in the shell: size 4 is 35 g, size 5 is 44 g, size 6 is 53 g, size 7 is 62 g and size 8 is 68 g. The swap compares those minimums.',
    'About 88% of an egg is edible once the shell is off, roughly one third yolk and two thirds white. For cakes and custards, beat the eggs and weigh out the amount shown.',
  ],
  sources: ['eggs'],
  run({ eggs, from, to }) {
    const grams = eggs * MIN[from];
    const use = Math.max(1, Math.round(grams / MIN[to]));
    const gap = ((use * MIN[to]) / grams - 1) * 100;
    return {
      results: [
        { label: 'Use', value: plural(use, `${SIZES[to].toLowerCase()} egg`) },
        { label: 'Exact equivalent', value: `${num(grams / MIN[to])} eggs` },
        { label: 'Beaten egg to weigh out', value: `${num(grams * 0.88, 0)} g` },
        { label: 'Difference if you use whole eggs', value: `${gap > 0 ? '+' : ''}${pct(gap, 1)}` },
      ],
      tables: [{ caption: 'NZ egg sizes', head: ['Size', 'Minimum in shell', 'Without shell'], rows: Object.entries(SIZES).map(([k, n]) => [n, `${MIN[k as keyof typeof MIN]} g`, `${num(MIN[k as keyof typeof MIN] * 0.88, 0)} g`]) }],
      notes: Math.abs(gap) > 8 ? ['The whole-egg swap is more than 8% out. Weigh beaten egg for baking that depends on it, such as sponges.'] : [],
    };
  },
});
