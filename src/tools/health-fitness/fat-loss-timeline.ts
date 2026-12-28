import { num } from '../../lib/format';
import { HEALTHLINE, bmi } from '../../lib/health-fitness';
import { defineTool, ToolError } from '../../lib/types';

const KJ_PER_KG = 32_300;
export default defineTool({
  slug: 'fat-loss-timeline',
  category: 'health-fitness',
  title: 'Weight goal timeline',
  summary: 'See roughly how many weeks a gentle change in energy could take to reach an adult weight goal, up or down, with safe limits.',
  keywords: ['weight goal calculator', 'how long to lose weight calculator', 'kilojoule deficit calculator', 'healthy weight gain timeline'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 100, integer: true, suffix: 'years', help: 'Adults only. Young people should not follow a weight goal without a health professional.' },
    height: { type: 'number', label: 'Height', default: 170, min: 120, max: 230, suffix: 'cm' },
    current: { type: 'number', label: 'Weight now', default: 85, min: 30, max: 300, suffix: 'kg' },
    goal: { type: 'number', label: 'Goal weight', default: 80, min: 30, max: 300, suffix: 'kg' },
    change: { type: 'number', label: 'Energy change a day', default: 1500, min: 200, max: 2100, suffix: 'kJ', help: 'Capped at 2,100 kJ, about 500 calories. Bigger cuts need medical advice.' },
  },
  how: [
    'Weeks are the kilograms to change times about 32,300 kJ per kilogram, divided by your weekly energy change. That is the old rule of 3,500 calories a pound.',
    'Real change slows as your body adapts, so it usually takes longer than this, and people respond differently. The figure is an estimate, not a promise.',
    'The tool will not plan a goal below a BMI of 18.5 or a large daily cut. BMI is itself a rough guide that fits some ethnic groups and body types poorly. Do not use it if you are pregnant, breastfeeding, unwell or have had an eating disorder.',
  ],
  sources: ['moh-weight'],
  run({ height, current, goal, change }) {
    if (bmi(goal, height) < 18.5) throw new ToolError(`That goal is below a healthy weight for your height. Choose ${num(Math.ceil(18.5 * (height / 100) ** 2 * 10) / 10, 1)} kg or more, or talk to your doctor.`);
    if (goal === current) throw new ToolError('Your goal is the same as your weight now, so there is nothing to plan.');
    const sign = goal < current ? -1 : 1;
    const perWeek = change * 7 / KJ_PER_KG;
    const weeks = Math.abs(goal - current) / perWeek;
    if (weeks > 260) throw new ToolError('That is more than five years at this rate. Pick a smaller first goal and review it with your doctor or nurse.');
    const step = Math.max(1, Math.ceil(weeks / 40));
    const marks = Array.from({ length: Math.ceil(weeks / step) + 1 }, (_, i) => i * step);
    return {
      results: [
        { label: 'Rough time', value: `${num(weeks, 0)} weeks` },
        { label: 'Change a week', value: `${num(perWeek)} kg` },
        { label: 'Total change', value: `${num(Math.abs(goal - current), 1)} kg ${sign < 0 ? 'down' : 'up'}` },
      ],
      charts: [{ type: 'line', title: 'Estimated weight', labels: marks.map(String), xLabel: 'Weeks', unit: 'kg', series: [{ name: 'Weight', values: marks.map((w) => sign < 0 ? Math.max(goal, current - w * perWeek) : Math.min(goal, current + w * perWeek)) }] }],
      notes: [
        'Weight is only one part of health. Eating well, moving more and sleeping better help even if the scales do not move.',
        'If food or weight is taking over your thoughts, you are not alone. Free call or text 1737 to talk with a trained counsellor, or see your doctor.',
        HEALTHLINE,
      ],
    };
  },
});
