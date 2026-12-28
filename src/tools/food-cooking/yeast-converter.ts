import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const TYPES = { fresh: 'Fresh yeast', active: 'Active dried yeast', instant: 'Instant or breadmaker yeast' } as const;
/** Grams that do the work of 1 g of fresh yeast, and grams in a level 5 ml teaspoon. */
const RATIO = { fresh: 1, active: 0.4, instant: 0.33 } as const;
const TSP = { active: 3.1, instant: 3.1 } as const;

export default defineTool({
  slug: 'yeast-converter',
  category: 'food-cooking',
  title: 'Yeast converter',
  summary: 'Swap fresh, active dried and instant yeast in a bread recipe, in grams and level teaspoons.',
  keywords: ['fresh yeast to dried yeast', 'instant yeast to active dry conversion', 'yeast conversion grams', 'breadmaker yeast substitute'],
  inputs: {
    from: { type: 'select', label: 'Recipe asks for', options: TYPES, default: 'fresh' },
    grams: { type: 'number', label: 'Amount', default: 20, min: 0.1, max: 1_000, suffix: 'g' },
    flour: { type: 'number', label: 'Flour in the recipe', default: 500, min: 50, max: 50_000, suffix: 'g' },
  },
  how: [
    'For the same rise, use 40% of the fresh yeast weight in active dried yeast, or 33% in instant yeast. This is the ratio bakers commonly use; packets differ a little, so follow yours if it gives a figure.',
    'A level teaspoon of dried yeast is taken as 3.1 g. Active dried yeast should be dissolved in warm water first. Instant yeast can go straight in with the flour.',
  ],
  run({ from, grams, flour }) {
    const fresh = grams / RATIO[from];
    return {
      results: [
        { label: 'Instant yeast', value: `${num(fresh * RATIO.instant, 1)} g` },
        { label: 'Instant yeast in teaspoons', value: `${num((fresh * RATIO.instant) / TSP.instant, 1)} tsp` },
        { label: 'Active dried yeast', value: `${num(fresh * RATIO.active, 1)} g` },
        { label: 'Active dried yeast in teaspoons', value: `${num((fresh * RATIO.active) / TSP.active, 1)} tsp` },
        { label: 'Fresh yeast', value: `${num(fresh, 1)} g` },
        { label: 'Instant yeast as a share of flour', value: `${num((fresh * RATIO.instant * 100) / flour)}%` },
      ],
      notes: ['Most loaves use 0.5% to 1.5% instant yeast. Less yeast and a longer rise gives more flavour.'],
    };
  },
});
