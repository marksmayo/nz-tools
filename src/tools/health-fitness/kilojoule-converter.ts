import { num, pct } from '../../lib/format';
import { KJ_PER_KCAL } from '../../lib/health-fitness';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'kilojoule-converter',
  category: 'health-fitness',
  title: 'Kilojoules to calories converter',
  summary: 'Convert kilojoules to calories or calories to kilojoules, for food labels, recipes, gym machines and overseas apps.',
  keywords: ['kj to calories', 'kilojoules to calories nz', 'calories to kilojoules', 'convert kj to kcal'],
  inputs: {
    amount: { type: 'number', label: 'Energy', default: 1000, min: 0, max: 10_000_000 },
    unit: { type: 'select', label: 'Convert from', options: { kj: 'Kilojoules (kJ)', kcal: 'Calories (kcal)' }, default: 'kj' },
  },
  how: [
    'One food calorie, written kcal or Cal, is 4.184 kilojoules. Divide kilojoules by 4.184 to get calories, or multiply calories by 4.184 to get kilojoules.',
    'New Zealand labels use kilojoules. The percentage daily intake shown on them is based on an average adult diet of 8,700 kJ, which is not a personal target.',
  ],
  run({ amount, unit }) {
    const kj = unit === 'kj' ? amount : amount * KJ_PER_KCAL;
    const kcal = kj / KJ_PER_KCAL;
    return {
      results: [
        unit === 'kj' ? { label: 'Calories', value: `${num(kcal, 1)} kcal` } : { label: 'Kilojoules', value: `${num(kj, 1)} kJ` },
        { label: 'Share of 8,700 kJ', value: pct(kj / 87, 1) },
        { label: 'Megajoules', value: `${num(kj / 1000)} MJ` },
      ],
      tables: [{ caption: 'Quick reference', head: ['kJ', 'kcal'], rows: [100, 250, 500, 1000, 2000, 5000, 8700].map((x) => [num(x), num(x / KJ_PER_KCAL, 0)]) }],
    };
  },
});
