import { weight } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const APPETITE = { light: 'Light, lots of sides', normal: 'Normal', big: 'Big eaters' } as const;
const FACTOR = { light: 0.75, normal: 1, big: 1.3 } as const;

export default defineTool({
  slug: 'bbq-planner',
  category: 'food-cooking',
  title: 'BBQ quantity planner',
  summary: 'How many sausages, steaks, patties, buns and salads to buy for a barbecue, with separate counts for adults and kids.',
  keywords: ['how much meat per person bbq', 'how many sausages per person', 'bbq shopping list calculator', 'bbq for 20 people'],
  inputs: {
    adults: { type: 'number', label: 'Adults', default: 12, min: 1, max: 500, integer: true },
    kids: { type: 'number', label: 'Kids', default: 6, min: 0, max: 500, integer: true },
    vegetarian: { type: 'number', label: 'Not eating meat', default: 2, min: 0, max: 500, integer: true, help: 'Included in the adults and kids above.' },
    appetite: { type: 'select', label: 'Appetite', options: APPETITE, default: 'normal' },
  },
  how: [
    'A child counts as half an adult. For each adult meat eater the plan allows two sausages plus one 150 g steak, chop or patty. Everyone gets two slices of bread or one bun, 200 g of salad and 40 ml of sauce. Vegetarians get two meat-free portions, and are counted as adults first.',
    'The amounts are rules of thumb, scaled by the appetite you choose and rounded up. Cook sausages, patties and chicken until they reach 75°C and no pink is left, and use clean plates for cooked meat.',
  ],
  sources: ['mpi'],
  run({ adults, kids, vegetarian, appetite }) {
    const f = FACTOR[appetite];
    const serves = adults + kids / 2;
    // Vegetarians count as adults first, so nobody goes short. Any beyond the number of adults must be kids.
    const veg = Math.min(vegetarian, adults) + Math.min(kids, Math.max(0, vegetarian - adults)) / 2;
    const meat = serves - veg;
    const up = (n: number) => num(Math.ceil(Number((n * f).toFixed(6))));
    return {
      results: [
        { label: 'Sausages', value: up(meat * 2) },
        { label: 'Steaks, chops or patties', value: up(meat) },
        { label: 'Vegetarian portions', value: up(veg * 2) },
        { label: 'Slices of bread', value: up(serves * 2) },
        { label: 'Salad and sides', value: weight(serves * 200 * f) },
        { label: 'Sauce', value: `${num(serves * 40 * f, 0)} ml` },
        { label: 'Loaves of bread', value: num(Math.ceil((serves * 2 * f) / 18)) },
      ],
      notes: ['A loaf is counted as 18 usable slices.'],
    };
  },
});
