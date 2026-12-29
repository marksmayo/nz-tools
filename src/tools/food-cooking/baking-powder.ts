import { teaspoons } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const UNITS = { cup: 'Cups', g: 'Grams' } as const;
const LEAVEN = { powder: 'Baking powder', soda: 'Baking soda and cream of tartar' } as const;

export default defineTool({
  slug: 'baking-powder',
  category: 'food-cooking',
  title: 'Self-raising flour substitute',
  summary: 'No self-raising flour? See how much baking powder, or baking soda and cream of tartar, to add to plain flour.',
  keywords: ['self raising flour substitute', 'how much baking powder per cup of flour', 'plain flour to self raising nz', 'make self raising flour'],
  inputs: {
    amount: { type: 'number', label: 'Self-raising flour in the recipe', default: 2, min: 0.25, max: 5_000 },
    unit: { type: 'select', label: 'Measured in', options: UNITS, default: 'cup' },
    leaven: { type: 'select', label: 'What you have', options: LEAVEN, default: 'powder' },
  },
  how: [
    'Use the same amount of plain flour and add 2 level teaspoons of baking powder for each 250 ml cup (125 g). Sift them together twice so the rise is even.',
    'One teaspoon of baking powder can be made from 1/4 teaspoon of baking soda and 1/2 teaspoon of cream of tartar. Use it straight away, because it starts working as soon as it is wet.',
  ],
  run({ amount, unit, leaven }) {
    const cups = unit === 'cup' ? amount : amount / 125;
    const powder = cups * 2;
    return {
      results: [
        ...(leaven === 'powder'
          ? [{ label: 'Baking powder', value: teaspoons(powder) }]
          : [
            { label: 'Baking soda', value: teaspoons(powder / 4, 8) },
            { label: 'Cream of tartar', value: teaspoons(powder / 2) },
          ]),
        { label: 'Plain flour', value: `${num(cups * 125, 0)} g` },
        { label: 'Plain flour in cups', value: num(cups) },
      ],
    };
  },
});
