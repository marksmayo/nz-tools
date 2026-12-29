import { num } from '../../lib/format';
import { parseTime, duration } from '../../lib/health-fitness';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'swim-pace',
  category: 'health-fitness',
  title: 'Swim pace and lengths calculator',
  summary: 'Work out your swimming pace per 100 metres, how many lengths make up a distance, and how long an ocean swim would take.',
  keywords: ['swim pace calculator', 'how many lengths is 1km', 'pace per 100m swimming', 'lengths in a 25m pool'],
  inputs: {
    pool: { type: 'select', label: 'Pool length', options: { 25: '25 m', 33: '33.3 m', 50: '50 m', own: 'Another length' }, default: '25' },
    own: { type: 'number', label: 'My pool', default: 20, min: 3, max: 200, suffix: 'm', showIf: { field: 'pool', in: ['own'] } },
    distance: { type: 'number', label: 'Distance swum', default: 1000, min: 10, max: 100_000, suffix: 'm' },
    time: { type: 'text', label: 'Time', default: '25:00', help: 'Minutes:seconds, or hours:minutes:seconds.' },
    goal: { type: 'number', label: 'Distance to predict', default: 2800, min: 10, max: 100_000, suffix: 'm', help: 'Many New Zealand ocean swims are between 1,000 and 3,000 m.' },
  },
  how: [
    'Pace is time divided by distance, for every 100 metres. Lengths are the distance divided by the pool length, rounded up. A lap is two lengths.',
    'The prediction keeps the same pace. Open water is often slower because there are no walls to push off, and waves, currents and steering add distance.',
  ],
  run({ pool, own, distance, time, goal }) {
    const size = { 25: 25, 33: 100 / 3, 50: 50, own }[pool];
    const perM = parseTime(time) / distance;
    if (perM < 0.4) throw new ToolError('That is faster than any swimmer. Check the distance and time. Write hours as 1:05:00, not 1:05.');
    const lengths = (m: number) => Math.ceil(m / size - 1e-9);
    return {
      results: [
        { label: 'Pace per 100 m', value: duration(perM * 100) },
        { label: 'Lengths swum', value: num(lengths(distance)) },
        { label: 'Time per length', value: duration(perM * size) },
        { label: 'Predicted time', value: duration(perM * goal) },
        { label: 'Lengths for that distance', value: num(lengths(goal)) },
      ],
      tables: [{ caption: 'At this pace', head: ['Distance', 'Lengths', 'Time'], rows: [100, 200, 400, 800, 1000, 1500, 3000].map((m) => [`${num(m)} m`, num(lengths(m)), duration(perM * m)]) }],
      notes: ['In open water, swim with others, wear a bright cap and check conditions first.'],
    };
  },
});
