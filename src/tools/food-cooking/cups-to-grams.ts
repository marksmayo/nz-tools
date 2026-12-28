import { CUP_ML, INGREDIENT_NAMES, INGREDIENTS, quarters, TBSP_ML, TSP_ML } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const UNITS = { cup: 'Cups (250 ml)', tbsp: 'Tablespoons (15 ml)', tsp: 'Teaspoons (5 ml)', g: 'Grams' } as const;
const ML = { cup: CUP_ML, tbsp: TBSP_ML, tsp: TSP_ML } as const;

export default defineTool({
  slug: 'cups-to-grams',
  category: 'food-cooking',
  title: 'Cups to grams converter',
  summary: 'Convert New Zealand 250 ml cups and spoons to grams, or grams back to cups, for flour, sugar, butter and other baking basics.',
  keywords: ['cups to grams nz', 'how many grams in a cup of flour', 'grams to cups', 'baking conversion chart'],
  inputs: {
    ingredient: { type: 'select', label: 'Ingredient', options: INGREDIENT_NAMES, default: 'flour' },
    amount: { type: 'number', label: 'Amount', default: 1, min: 0.01, max: 10_000 },
    unit: { type: 'select', label: 'Measured in', options: UNITS, default: 'cup' },
  },
  how: [
    'A New Zealand metric cup is 250 ml. Each ingredient has its own weight per cup, so the same cup holds 125 g of flour but about 220 g of sugar.',
    'The cup weights are typical kitchen averages for a level cup, not an official standard. How firmly you pack the cup can change the weight by 10% or more, so weigh the ingredient when it matters.',
  ],
  run({ ingredient, amount, unit }) {
    const perCup = INGREDIENTS[ingredient][1];
    const grams = unit === 'g' ? amount : (amount * ML[unit] * perCup) / CUP_ML;
    const cups = grams / perCup;
    const g = { label: 'Weight', value: `${num(grams, 1)} g` };
    const c = { label: 'NZ cups', value: num(cups) };
    return {
      results: [
        ...(unit === 'g' ? [c, g] : [g, c]),
        { label: 'Nearest quarter cup', value: quarters(cups) },
        { label: 'NZ tablespoons', value: num((cups * CUP_ML) / TBSP_ML, 1) },
      ],
      tables: [{
        caption: 'Grams in one level 250 ml cup', head: ['Ingredient', '1 cup', '1/2 cup', '1 tablespoon'],
        rows: Object.values(INGREDIENTS).map(([name, w]) => [name, `${w} g`, `${num(w / 2, 0)} g`, `${num((w * TBSP_ML) / CUP_ML, 0)} g`]),
      }],
    };
  },
});
