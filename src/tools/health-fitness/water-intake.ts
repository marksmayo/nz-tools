import { num } from '../../lib/format';
import { HEALTHLINE } from '../../lib/health-fitness';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'water-intake',
  category: 'health-fitness',
  title: 'Daily water intake calculator',
  summary: 'Get a rough daily fluid guide for a healthy adult from body weight, exercise and hot weather, shown in litres and glasses.',
  keywords: ['how much water should i drink', 'daily water intake calculator', 'litres of water per day', 'water intake by weight'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 120, integer: true, suffix: 'years', help: 'Adults only.' },
    weight: { type: 'number', label: 'Weight', default: 70, min: 35, max: 300, suffix: 'kg' },
    rate: { type: 'number', label: 'Fluid per kg', default: 30, min: 20, max: 40, suffix: 'ml', help: 'A rule-of-thumb estimate.' },
    exercise: { type: 'number', label: 'Exercise', default: 30, min: 0, max: 600, suffix: 'minutes a day' },
    hot: { type: 'checkbox', label: 'Hot day', default: false },
  },
  how: [
    'The base is your weight times about 30 ml, held to no more than 3 litres because needs do not keep rising with weight. Exercise adds about 500 ml an hour, and a hot day adds about another 500 ml.',
    'These are rough estimates for healthy adults, not a medical target. All drinks count, food adds more, and thirst and pale yellow urine are good everyday guides.',
    'Do not force fluids. Drinking a lot of plain water quickly can be dangerous, so spread it over the day.',
  ],
  run({ age, weight, rate, exercise, hot }) {
    const base = Math.min(3, weight * rate / 1000);
    const total = base + exercise / 60 * 0.5 + (hot ? 0.5 : 0);
    return {
      results: [
        { label: 'Fluids for the day', value: `${num(total, 1)} L` },
        { label: 'Glasses of 250 ml', value: num(total * 4, 0) },
        { label: 'Without exercise or heat', value: `${num(base, 1)} L` },
      ],
      notes: [
        'If you have heart, kidney or liver problems, are pregnant or breastfeeding, or take water tablets, follow your health team’s advice instead.',
        ...(age >= 65 ? ['Thirst fades with age, so it helps to have a drink with every meal and snack.'] : []),
        HEALTHLINE,
      ],
    };
  },
});
