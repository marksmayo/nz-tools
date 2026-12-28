import { TBSP_ML, TSP_ML } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const SPOONS = { au: 'Australian tablespoon (20 ml)', nz: 'NZ or UK tablespoon (15 ml)', us: 'US tablespoon (14.8 ml)', dessert: 'Dessertspoon (10 ml)' } as const;
const ML = { au: 20, nz: TBSP_ML, us: 14.787, dessert: 10 } as const;

export default defineTool({
  slug: 'tablespoon-converter',
  category: 'food-cooking',
  title: 'Australian, NZ and US tablespoon converter',
  summary: 'An Australian tablespoon is 20 ml but a New Zealand one is 15 ml. Convert spoon measures so the recipe turns out right.',
  keywords: ['australian tablespoon vs nz tablespoon', 'tablespoon ml nz', 'how many teaspoons in a tablespoon', '20ml tablespoon'],
  inputs: {
    amount: { type: 'number', label: 'Tablespoons in the recipe', default: 2, min: 0.25, max: 100 },
    spoon: { type: 'select', label: 'Where the recipe is from', options: SPOONS, default: 'au' },
  },
  how: [
    'The amount is turned into millilitres, then into whole New Zealand 15 ml tablespoons with the rest in 5 ml teaspoons, to the nearest quarter teaspoon.',
    'A teaspoon is 5 ml in New Zealand and Australia, so only tablespoons need converting. It matters most for salt, baking powder and gelatine.',
  ],
  run({ amount, spoon }) {
    const ml = amount * ML[spoon];
    const quarterTsp = Math.round((ml / TSP_ML) * 4);
    const tbsp = Math.floor(quarterTsp / 12);
    return {
      results: [
        { label: 'Use this many NZ measures', value: `${num(tbsp)} tbsp + ${num((quarterTsp % 12) / 4)} tsp` },
        { label: 'Volume', value: `${num(ml, 1)} ml` },
        { label: 'NZ tablespoons', value: num(ml / TBSP_ML) },
        { label: 'Teaspoons', value: num(ml / TSP_ML) },
      ],
      tables: [{
        caption: 'The same volume in other spoons', head: ['Spoon', 'How many'],
        rows: Object.entries(SPOONS).map(([k, name]) => [name, num(ml / ML[k as keyof typeof ML])]),
      }],
    };
  },
});
