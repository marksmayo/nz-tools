import { weight } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const FOODS = { white: 'White rice', brown: 'Brown rice', pasta: 'Dried pasta', fresh: 'Fresh pasta', noodles: 'Dried noodles', couscous: 'Couscous' } as const;
/** Raw g for a normal main, cooked weight per raw g, water ml per raw g (0 = boil in plenty). */
const RULE = { white: [75, 2.8, 1.5], brown: [75, 2.5, 2], pasta: [100, 2.2, 0], fresh: [130, 1.5, 0], noodles: [80, 2.5, 0], couscous: [65, 2.5, 1.25] } as const;
const SERVE = { side: 'Side dish', main: 'Main', big: 'Big eaters' } as const;
const FACTOR = { side: 0.6, main: 1, big: 1.4 } as const;

export default defineTool({
  slug: 'rice-pasta-portions',
  category: 'food-cooking',
  title: 'Rice and pasta portion calculator',
  summary: 'How much dry rice, pasta, noodles or couscous to cook per person, how much water to use and what it weighs once cooked.',
  keywords: ['how much rice per person', 'pasta per person grams', 'rice to water ratio', 'how much pasta for 4'],
  inputs: {
    food: { type: 'select', label: 'Cooking', options: FOODS, default: 'white' },
    people: { type: 'number', label: 'People', default: 4, min: 1, max: 500, integer: true },
    serve: { type: 'select', label: 'Served as', options: SERVE, default: 'main' },
  },
  how: [
    'A main serve is about 75 g of uncooked rice, 100 g of dried pasta, 130 g of fresh pasta, 80 g of dried noodles or 65 g of couscous. Side dishes use 60% of that and big eaters 140%.',
    'Rice water is for the absorption method with a tight lid. Boil pasta and noodles in 1 litre of water per 100 g. All of these are typical amounts, so check the packet.',
    'New Zealand Food Safety advises chilling leftover rice within 2 hours and eating it within 2 days, because spores in rice can survive cooking.',
  ],
  sources: ['mpi'],
  run({ food, people, serve }) {
    const [raw, swell, water] = RULE[food];
    const g = raw * FACTOR[serve] * people;
    return {
      results: [
        { label: 'Weigh out uncooked', value: weight(g) },
        { label: 'Per person', value: `${num(raw * FACTOR[serve], 0)} g` },
        { label: 'Cooked weight, about', value: weight(g * swell) },
        { label: 'Water', value: water === 0 ? `${num(g / 100, 1)} L, then drain` : `${num(g * water, 0)} ml` },
      ],
    };
  },
});
