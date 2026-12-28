import { num } from '../../lib/format';
import { KJ_PER_KCAL, SEX, restingKj } from '../../lib/health-fitness';
import { defineTool } from '../../lib/types';

const LEVELS = {
  low: { name: 'Mostly sitting', factor: 1.2 }, light: { name: 'Lightly active, 1 to 3 days a week', factor: 1.375 },
  moderate: { name: 'Active, 3 to 5 days a week', factor: 1.55 }, high: { name: 'Very active, 6 to 7 days a week', factor: 1.725 },
} as const;
export default defineTool({
  slug: 'calorie-needs',
  category: 'health-fitness',
  title: 'Daily energy needs in kilojoules',
  summary: 'Estimate the kilojoules an adult uses in a day from age, height, weight and activity, using the Mifflin-St Jeor formula.',
  keywords: ['daily kilojoule needs calculator', 'how many kilojoules should i eat', 'tdee calculator nz', 'bmr calculator'],
  inputs: {
    sex: { type: 'select', label: 'Sex used in the formula', options: SEX, default: 'female' },
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 100, integer: true, suffix: 'years', help: 'The formula is for adults only.' },
    height: { type: 'number', label: 'Height', default: 168, min: 120, max: 230, suffix: 'cm' },
    weight: { type: 'number', label: 'Weight', default: 70, min: 35, max: 300, suffix: 'kg' },
    activity: { type: 'select', label: 'Activity', options: { low: 'Mostly sitting', light: 'Lightly active, 1 to 3 days a week', moderate: 'Active, 3 to 5 days a week', high: 'Very active, 6 to 7 days a week' }, default: 'light' },
  },
  how: [
    'Resting energy uses the Mifflin-St Jeor equation: 10 x kg + 6.25 x cm - 5 x age, then plus 5 for men or minus 161 for women. That is in kilocalories, and each one is 4.184 kJ.',
    'Daily needs multiply resting energy by an activity factor from 1.2 to 1.725. These are averages, and real needs often differ by 10% or more either way.',
    'The estimate is for adults aged 18 and over. It does not cover pregnancy, breastfeeding, illness or heavy training. A dietitian can help with those.',
  ],
  run({ sex, age, height, weight, activity }) {
    const rest = restingKj(sex, age, height, weight);
    const levels = Object.values(LEVELS);
    const total = rest * LEVELS[activity].factor;
    return {
      results: [
        { label: 'Energy used in a day', value: `${num(total, 0)} kJ` },
        { label: 'In calories', value: `${num(total / KJ_PER_KCAL, 0)} kcal` },
        { label: 'Used at rest', value: `${num(rest, 0)} kJ` },
        { label: 'Likely range', value: `${num(total * 0.9, 0)} to ${num(total * 1.1, 0)} kJ` },
      ],
      tables: [{ caption: 'By activity level', head: ['Activity', 'kJ a day'], rows: levels.map((l) => [l.name, num(rest * l.factor, 0)]) }],
      notes: ['This estimates what keeps your weight steady. It is not a target to eat below.'],
    };
  },
});
