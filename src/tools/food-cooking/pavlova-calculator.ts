import { quarters } from '../../lib/food-cooking';
import { num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const MODES = { whites: 'Egg whites I have', people: 'People to feed' } as const;

export default defineTool({
  slug: 'pavlova-calculator',
  category: 'food-cooking',
  title: 'Pavlova calculator',
  summary: 'Work out the caster sugar, cornflour, vinegar and cream for a pavlova from your egg whites or the number of guests.',
  keywords: ['pavlova recipe egg whites to sugar', 'pavlova for 12 people', 'pavlova sugar per egg white', 'kiwi pavlova'],
  inputs: {
    mode: { type: 'select', label: 'Work from', options: MODES, default: 'people' },
    whites: { type: 'number', label: 'Egg whites', default: 4, min: 1, max: 60, integer: true, showIf: { field: 'mode', in: ['whites'] } },
    people: { type: 'number', label: 'People', default: 10, min: 1, max: 120, integer: true, showIf: { field: 'mode', in: ['people'] } },
    sugar: { type: 'number', label: 'Caster sugar per white', default: 55, min: 40, max: 80, suffix: 'g', help: 'About 1/4 cup. Most recipes use 50 to 60 g.' },
  },
  how: [
    'A classic pavlova uses about 55 g (1/4 cup) of caster sugar for each egg white, with 1/2 teaspoon of cornflour and 1/4 teaspoon of vinegar. Allow two serves from each white and 75 ml of cream to top each white.',
    'These are common home-baking proportions, not a tested recipe. Beat until the sugar has dissolved and no grit is left, bake low and slow, and let it cool in the oven.',
  ],
  run({ mode, whites, people, sugar }) {
    const n = mode === 'whites' ? whites : Math.ceil(people / 2);
    const g = n * sugar;
    return {
      results: [
        { label: 'Caster sugar', value: `${num(g)} g` },
        { label: 'Egg whites', value: num(n) },
        { label: 'Cornflour', value: `${quarters(n / 2)} tsp` },
        { label: 'White vinegar', value: `${quarters(n / 4)} tsp` },
        { label: 'Cream to whip', value: `${num(n * 75)} ml` },
        { label: 'Serves about', value: plural(n * 2, 'person', 'people') },
      ],
      notes: n > 8 ? ['Bake more than 8 whites as two or more pavlovas so the centre cooks through.'] : [],
    };
  },
});
