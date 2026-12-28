import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const GOALS = {
  everyday: { name: 'Everyday health', low: 0.8, high: 1 }, active: { name: 'Regular exercise', low: 1.2, high: 1.6 },
  muscle: { name: 'Building muscle', low: 1.6, high: 2.2 }, older: { name: 'Staying strong over 65', low: 1, high: 1.2 },
} as const;
export default defineTool({
  slug: 'protein-needs',
  category: 'health-fitness',
  title: 'Protein needs calculator',
  summary: 'Estimate how many grams of protein an adult needs each day for everyday health, exercise, building muscle or later life.',
  keywords: ['protein calculator nz', 'how much protein do i need', 'grams of protein per kg', 'protein for building muscle'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 120, integer: true, suffix: 'years', help: 'Adults only.' },
    weight: { type: 'number', label: 'Weight', default: 70, min: 35, max: 250, suffix: 'kg' },
    goal: { type: 'select', label: 'Goal', options: { everyday: 'Everyday health', active: 'Regular exercise', muscle: 'Building muscle', older: 'Staying strong over 65' }, default: 'everyday' },
    meals: { type: 'number', label: 'Meals a day', default: 3, min: 1, max: 8, integer: true },
  },
  how: [
    'Protein is your weight times a range in grams per kg: 0.8 to 1 for everyday health, 1 to 1.2 for people over 65, 1.2 to 1.6 with regular exercise and 1.6 to 2.2 when building muscle. These are commonly used estimates, not an official target.',
    'Most New Zealanders already eat enough protein from ordinary food such as eggs, milk, fish, meat, beans, lentils and nuts. If your weight is well above average for your height, the lower end is usually plenty.',
    'If you have kidney or liver disease, are pregnant or are recovering from illness, ask your doctor or a dietitian before changing how much you eat.',
  ],
  run({ age, weight, goal, meals }) {
    const { low, high } = GOALS[goal];
    return {
      results: [
        { label: 'Protein each day', value: `${num(weight * low, 0)} to ${num(weight * high, 0)} g` },
        { label: 'Per meal', value: `${num(weight * low / meals, 0)} to ${num(weight * high / meals, 0)} g` },
        { label: 'Grams per kg', value: `${low} to ${high} g` },
      ],
      tables: [{ caption: 'Protein in common foods, rough amounts', head: ['Food', 'Protein'], rows: [['Two eggs', '12 g'], ['Cup of milk', '9 g'], ['Palm of cooked chicken or beef, 100 g', '30 g'], ['Small tin of tuna', '17 g'], ['Cup of cooked lentils', '18 g'], ['Two slices of wholegrain bread', '8 g']] }],
      notes: age >= 65 && goal === 'everyday' ? ['Older adults often do better with more protein. Try the over 65 option.'] : [],
    };
  },
});
