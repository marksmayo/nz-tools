import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'one-rep-max',
  category: 'health-fitness',
  title: 'One rep max calculator',
  summary: 'Estimate the most you could lift once from a lighter set, using the Epley and Brzycki formulas, with training weights to match.',
  keywords: ['one rep max calculator kg', '1rm calculator', 'epley brzycki formula', 'bench press max calculator'],
  inputs: {
    weight: { type: 'number', label: 'Weight lifted', default: 80, min: 1, max: 600, suffix: 'kg' },
    reps: { type: 'number', label: 'Reps completed', default: 5, min: 1, max: 12, integer: true, help: 'Estimates are not reliable past 12 reps.' },
    round: { type: 'number', label: 'Round weights to', default: 2.5, min: 0.5, max: 20, suffix: 'kg' },
  },
  how: [
    'Epley adds one thirtieth of the weight for each rep. Brzycki multiplies the weight by 36 and divides by 37 less the reps. The headline is the average of the two.',
    'Estimates are best from sets of 2 to 6 hard reps and vary by lift and person. You do not need to test a true maximum to get stronger.',
  ],
  run({ weight, reps, round }) {
    const epley = reps === 1 ? weight : weight * (1 + reps / 30);
    const brzycki = weight * 36 / (37 - reps);
    const max = (epley + brzycki) / 2;
    const near = (kg: number) => num(Math.round(kg / round) * round);
    return {
      results: [
        { label: 'Estimated one rep max', value: `${num(max, 1)} kg` },
        { label: 'Epley', value: `${num(epley, 1)} kg` },
        { label: 'Brzycki', value: `${num(brzycki, 1)} kg` },
      ],
      tables: [{ caption: 'Training weights', head: ['Share of max', 'Weight', 'Rough reps'], rows: [[95, '2'], [90, '4'], [85, '6'], [80, '8'], [75, '10'], [70, '12'], [60, '15 or more']].map(([p, r]) => [`${p}%`, `${near(max * Number(p) / 100)} kg`, String(r)]) }],
      notes: ['Warm up, use safety bars or a spotter, and stop if you feel sharp pain. New lifters should learn technique with a coach before lifting heavy.'],
    };
  },
});
