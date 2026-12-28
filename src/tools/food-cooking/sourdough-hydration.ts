import { num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const feel = (h: number) => (h < 65 ? 'Firm and easy to shape' : h < 75 ? 'Soft, a good everyday loaf' : h < 85 ? 'Wet, needs folds and practice' : 'Very wet, like ciabatta');

export default defineTool({
  slug: 'sourdough-hydration',
  category: 'food-cooking',
  title: 'Sourdough hydration calculator',
  summary: "Find the true hydration of your sourdough including the starter, with baker's percentages for water, starter and salt.",
  keywords: ['sourdough hydration calculator', "baker's percentage calculator", 'sourdough starter hydration', 'bread hydration nz'],
  inputs: {
    flour: { type: 'number', label: 'Flour', default: 500, min: 50, max: 50_000, suffix: 'g' },
    water: { type: 'number', label: 'Water', default: 350, min: 0, max: 50_000, suffix: 'g' },
    starter: { type: 'number', label: 'Starter', default: 100, min: 0, max: 20_000, suffix: 'g' },
    starterHydration: { type: 'number', label: 'Starter hydration', default: 100, min: 40, max: 200, suffix: '%', help: '100% means it is fed equal weights of flour and water.' },
    salt: { type: 'number', label: 'Salt', default: 10, min: 0, max: 2_000, suffix: 'g' },
    target: { type: 'number', label: 'Hydration you want', default: 75, min: 50, max: 110, suffix: '%' },
  },
  how: [
    'The starter is split into its flour and water, so 100 g at 100% hydration adds 50 g of each. Hydration is all the water divided by all the flour.',
    "Baker's percentages compare each ingredient with the flour you weigh out, which is always 100%. The water to add for your target counts the starter too.",
  ],
  run({ flour, water, starter, starterHydration, salt, target }) {
    const starterFlour = starter / (1 + starterHydration / 100);
    const allFlour = flour + starterFlour;
    const allWater = water + starter - starterFlour;
    const hydration = (allWater / allFlour) * 100;
    const change = (allFlour * target) / 100 - allWater;
    const dough = flour + water + starter + salt;
    return {
      results: [
        { label: 'True hydration', value: pct(hydration, 1) },
        { label: 'Dough will be', value: feel(hydration) },
        { label: 'To reach your target', value: change >= 0 ? `Add ${num(change, 0)} g of water` : `Use ${num(-change, 0)} g less water` },
        { label: 'Dough weight', value: `${num(dough, 0)} g` },
        { label: 'Salt as a share of all flour', value: pct((salt / allFlour) * 100, 1) },
        { label: 'Baked loaf, about', value: `${num(dough * 0.87, 0)} g` },
      ],
      tables: [{
        caption: "Baker's percentages", head: ['Ingredient', 'Weight', 'Share of flour'],
        rows: ([['Flour', flour], ['Water', water], ['Starter', starter], ['Salt', salt]] as const).map(([n, g]) => [n, `${num(g)} g`, pct((g / flour) * 100, 1)]),
      }],
      notes: ['The baked weight assumes the loaf loses about 13% of its weight as steam, which varies with size and crust.'],
    };
  },
});
