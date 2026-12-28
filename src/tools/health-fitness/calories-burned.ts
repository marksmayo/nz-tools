import { num } from '../../lib/format';
import { KJ_PER_KCAL } from '../../lib/health-fitness';
import { defineTool } from '../../lib/types';

const MET = {
  walk: { name: 'Walking, brisk', met: 4.3 }, tramp: { name: 'Tramping with a pack', met: 7.8 }, run: { name: 'Running, about 10 km/h', met: 9.8 },
  cycle: { name: 'Cycling, moderate', met: 8 }, swim: { name: 'Swimming laps, moderate', met: 5.8 }, weights: { name: 'Weights, moderate', met: 3.5 },
  yoga: { name: 'Yoga', met: 2.5 }, garden: { name: 'Gardening', met: 3.8 }, mow: { name: 'Mowing with a push mower', met: 5.5 },
  touch: { name: 'Touch or football', met: 8 }, netball: { name: 'Netball or basketball', met: 6.5 },
} as const;
export default defineTool({
  slug: 'calories-burned',
  category: 'health-fitness',
  title: 'Exercise energy calculator',
  summary: 'Estimate the kilojoules and calories you use walking, tramping, running, swimming, gardening or playing sport.',
  keywords: ['calories burned calculator nz', 'kilojoules burned walking', 'met calculator', 'calories burned tramping'],
  inputs: {
    activity: { type: 'select', label: 'Activity', options: { walk: 'Walking, brisk', tramp: 'Tramping with a pack', run: 'Running, about 10 km/h', cycle: 'Cycling, moderate', swim: 'Swimming laps, moderate', weights: 'Weights, moderate', yoga: 'Yoga', garden: 'Gardening', mow: 'Mowing with a push mower', touch: 'Touch or football', netball: 'Netball or basketball', own: 'Enter my own MET value' }, default: 'walk' },
    own: { type: 'number', label: 'MET value', default: 5, min: 1, max: 25, showIf: { field: 'activity', in: ['own'] } },
    minutes: { type: 'number', label: 'Time', default: 45, min: 1, max: 1440, suffix: 'minutes' },
    weight: { type: 'number', label: 'Weight', default: 70, min: 30, max: 300, suffix: 'kg' },
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 120, integer: true, suffix: 'years', help: 'The values are for adults only.' },
  },
  how: [
    'A MET compares an activity with sitting still, which is 1 MET or about 1 kcal per kg an hour. Energy is METs times weight times hours, and 1 kcal is 4.184 kJ.',
    'The extra energy leaves out what you would have used resting anyway. MET values here are typical estimates. Effort, fitness, hills and age change the real figure by 20% or more, and gym machines and watches are no more exact.',
  ],
  run({ activity, own, minutes, weight, age }) {
    const met = activity === 'own' ? own : MET[activity].met;
    const kcal = met * weight * minutes / 60;
    const extra = (met - 1) * weight * minutes / 60;
    return {
      results: [
        { label: 'Energy used', value: `${num(kcal * KJ_PER_KCAL, 0)} kJ` },
        { label: 'In calories', value: `${num(kcal, 0)} kcal` },
        { label: 'Extra above resting', value: `${num(extra * KJ_PER_KCAL, 0)} kJ` },
        { label: 'Effort', value: met < 3 ? 'Light' : met < 6 ? 'Moderate' : 'Vigorous' },
      ],
      tables: [{ caption: 'Same time, other activities', head: ['Activity', 'MET', 'kJ'], rows: Object.values(MET).map((a) => [a.name, num(a.met, 1), num(a.met * weight * minutes / 60 * KJ_PER_KCAL, 0)]) }],
      notes: [
        'Moving is good for your heart, mood and sleep whatever the number says. You do not need to earn food with exercise.',
        ...(age >= 65 ? ['These estimates run high for many people over 65. Adding balance and strength activities is well worth it.'] : []),
      ],
    };
  },
});
