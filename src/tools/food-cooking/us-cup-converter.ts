import { CUP_ML } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const UNITS = {
  cup: 'US cups', stick: 'Sticks of butter', oz: 'Ounces (weight)', lb: 'Pounds', floz: 'US fluid ounces', pint: 'US pints', quart: 'US quarts',
} as const;
/** Millilitres for volumes and grams for weights. */
const VOLUME: Partial<Record<keyof typeof UNITS, number>> = { cup: 236.588, floz: 29.5735, pint: 473.176, quart: 946.353 };
const GRAMS = { cup: 0, floz: 0, pint: 0, quart: 0, stick: 113.398, oz: 28.3495, lb: 453.592 } as const;

export default defineTool({
  slug: 'us-cup-converter',
  category: 'food-cooking',
  title: 'US recipe converter',
  summary: 'Turn US cups, sticks of butter, ounces, pounds and pints in an American recipe into metric and New Zealand 250 ml cups.',
  keywords: ['us cups to nz cups', 'stick of butter in grams', 'american recipe conversion', 'ounces to grams'],
  inputs: {
    amount: { type: 'number', label: 'Amount in the recipe', default: 1, min: 0.01, max: 1_000 },
    unit: { type: 'select', label: 'US measure', options: UNITS, default: 'cup' },
  },
  how: [
    'A US cup is 236.6 ml (240 ml on US nutrition labels), about 5% smaller than the New Zealand 250 ml cup. If every ingredient is in cups you can use NZ cups throughout, because the proportions stay the same.',
    'A US stick of butter is a quarter of a pound, 113 g. An ounce of weight is 28.35 g, and a US fluid ounce of volume is 29.6 ml. A US pint is 473 ml, smaller than the 568 ml imperial pint.',
  ],
  run({ amount, unit }) {
    const perUnit = VOLUME[unit];
    if (perUnit === undefined) {
      const g = amount * GRAMS[unit];
      return {
        results: [
          { label: 'Metric', value: `${num(g, 0)} g` },
          { label: 'Kilograms', value: `${num(g / 1000, 3)} kg` },
          { label: 'Butter or water in NZ cups', value: num(g / 240, 2) },
        ],
        notes: ['The cup figure uses 240 g a cup, midway between butter (about 230 g) and water (250 g). Other ingredients differ.'],
      };
    }
    const ml = amount * perUnit;
    return {
      results: [
        { label: 'Metric', value: `${num(ml, 0)} ml` },
        { label: 'NZ cups (250 ml)', value: num(ml / CUP_ML) },
        { label: 'NZ tablespoons (15 ml)', value: num(ml / 15, 1) },
      ],
    };
  },
});
