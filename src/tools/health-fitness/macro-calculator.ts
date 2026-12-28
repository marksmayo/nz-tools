import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'macro-calculator',
  category: 'health-fitness',
  title: 'Macro split calculator',
  summary: 'Turn a daily kilojoule amount into grams of carbohydrate, protein and fat for the percentages you choose.',
  keywords: ['macro calculator nz', 'macros in grams from kilojoules', 'carbs protein fat split', 'kj per gram of protein'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 120, integer: true, suffix: 'years', help: 'Adults only.' },
    energy: { type: 'number', label: 'Energy for the day', default: 8700, min: 6000, max: 25_000, suffix: 'kJ', help: 'Below 6,000 kJ a day needs advice from a health professional, so it is not offered here.' },
    carbs: { type: 'number', label: 'Carbohydrate', default: 50, min: 0, max: 100, suffix: '%' },
    protein: { type: 'number', label: 'Protein', default: 20, min: 0, max: 100, suffix: '%' },
    fat: { type: 'number', label: 'Fat', default: 30, min: 0, max: 100, suffix: '%' },
  },
  how: [
    'Carbohydrate and protein have 17 kJ a gram and fat has 37 kJ a gram, the values used on New Zealand food labels. Grams are the energy share divided by those figures.',
    'A common balanced range for adults is 45 to 65% carbohydrate, 15 to 25% protein and 20 to 35% fat. Fibre and alcohol also hold energy and are not split out here.',
    'Tracking macros is optional and does not suit everyone. If counting food makes you anxious, talk to your doctor or a dietitian. If you have diabetes or another condition, ask them before changing your diet.',
  ],
  run({ energy, carbs, protein, fat }) {
    if (Math.abs(carbs + protein + fat - 100) > 0.01) throw new ToolError(`The three percentages must add to 100. Yours add to ${num(carbs + protein + fat)}.`);
    const rows = [
      { name: 'Carbohydrate', share: carbs, kj: 17, low: 45, high: 65 },
      { name: 'Protein', share: protein, kj: 17, low: 15, high: 25 },
      { name: 'Fat', share: fat, kj: 37, low: 20, high: 35 },
    ];
    const outside = rows.filter((r) => r.share < r.low || r.share > r.high).map((r) => r.name.toLowerCase());
    return {
      results: [
        ...rows.map((r) => ({ label: `${r.name} a day`, value: `${num(energy * r.share / 100 / r.kj, 0)} g` })),
        { label: 'Balanced range', value: outside.length === 0 ? 'All three are inside it' : `Outside it for ${outside.join(' and ')}` },
      ],
      charts: [{ type: 'bar', title: 'Energy from each', labels: rows.map((r) => r.name), unit: 'kJ', series: [{ name: 'Energy', values: rows.map((r) => energy * r.share / 100) }] }],
    };
  },
});
