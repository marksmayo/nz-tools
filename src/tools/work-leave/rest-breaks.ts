import { clock, minutes } from '../../lib/dates';
import { hm } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Default breaks for a work period of up to 8 hours: [share of the period, kind]. */
const breaksFor = (hours: number): [number, 'rest' | 'meal'][] =>
  hours < 2 ? []
    : hours <= 4 ? [[1 / 2, 'rest']]
      : hours <= 6 ? [[1 / 3, 'rest'], [2 / 3, 'meal']]
        : [[1 / 4, 'rest'], [1 / 2, 'meal'], [3 / 4, 'rest']];

export default defineTool({
  slug: 'rest-breaks',
  category: 'work-leave',
  title: 'Rest and meal break calculator',
  summary: 'Find the rest and meal breaks you must get for any shift length, which ones are paid and when they should fall.',
  keywords: ['rest breaks nz law', 'meal break entitlement', '10 minute paid break', 'breaks for 8 hour shift'],
  inputs: {
    start: { type: 'time', label: 'Shift starts', default: '08:00' },
    hours: { type: 'number', label: 'Shift length', default: 8, min: 0.5, max: 16, suffix: 'hours', help: 'From start to finish, including breaks.' },
  },
  how: [
    'From 2 up to 4 hours: one paid 10 minute rest break. Over 4 and up to 6 hours: one paid rest break and one unpaid 30 minute meal break. Over 6 and up to 8 hours: two paid rest breaks and one unpaid meal break. After 8 hours the count starts again for the extra time.',
    'You and your employer can agree on when breaks are taken. The times shown are the ones the law falls back on if you do not agree, as long as they are reasonable and practicable.',
    'Some essential services, and jobs covered by other break rules such as driving log books, work differently.',
  ],
  sources: ['employment-breaks'],
  run({ start, hours }) {
    const first = Math.min(hours, 8);
    const from = minutes(start);
    const breaks = [
      ...breaksFor(first).map(([at, kind]) => ({ at: at * first, kind })),
      ...breaksFor(hours - first).map(([at, kind]) => ({ at: first + at * (hours - first), kind })),
    ];
    const meals = breaks.filter((b) => b.kind === 'meal').length;
    return {
      results: [
        { label: 'Paid 10 minute rest breaks', value: String(breaks.length - meals) },
        { label: 'Unpaid 30 minute meal breaks', value: String(meals) },
        { label: 'Paid time', value: hm(hours * 60 - meals * 30) },
        { label: 'Shift ends', value: clock(from + hours * 60) },
      ],
      tables: breaks.length ? [{
        caption: 'Break times if you have not agreed on others', head: ['Around', 'Break', 'Paid'],
        rows: breaks.map((b) => [clock(from + b.at * 60), ...(b.kind === 'meal' ? ['30 minute meal break', 'No'] : ['10 minute rest break', 'Yes'])]),
      }] : [],
    };
  },
});
