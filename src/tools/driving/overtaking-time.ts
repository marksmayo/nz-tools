import { hm, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const minSec = (minutes: number) => {
  const s = Math.round(minutes * 60);
  return `${num(Math.floor(s / 60))} min ${s % 60} s`;
};

export default defineTool({
  slug: 'overtaking-time',
  category: 'driving',
  title: 'How much time does speeding save?',
  summary: 'See how few minutes a faster average speed saves on your trip, and how much harder a crash at that speed would be.',
  keywords: ['time saved by speeding', 'is speeding worth it', 'time saved driving faster calculator'],
  inputs: {
    km: { type: 'number', label: 'Distance', default: 20, min: 0.1, max: 3000, suffix: 'km' },
    slow: { type: 'number', label: 'Average speed now', default: 80, min: 5, max: 110, suffix: 'km/h', help: 'Averages sit well below the limit because of corners, towns and traffic.' },
    fast: { type: 'number', label: 'Faster average speed', default: 90, min: 6, max: 200, suffix: 'km/h' },
  },
  how: ['Time is distance divided by speed, worked out for both speeds. The saving is the difference.', 'Crash energy grows with the square of speed, so a small increase in speed adds much more force.'],
  run({ km, slow, fast }) {
    if (fast <= slow) throw new ToolError('The faster speed must be higher than your speed now.');
    const time = (kmh: number) => (km / kmh) * 60;
    const saved = time(slow) - time(fast);
    return {
      results: [
        { label: 'Time saved', value: minSec(saved) },
        { label: 'Trip time now', value: hm(time(slow)) },
        { label: 'Trip time going faster', value: hm(time(fast)) },
        { label: 'Extra crash energy', value: `${num(((fast / slow) ** 2 - 1) * 100, 0)}%` },
        { label: 'Saved per 10 km', value: `${num((saved / km) * 600, 0)} seconds` },
      ],
      notes: ['Going faster than your car\'s average rarely lifts the average by as much, because you meet the same traffic and corners. Stay within the limit.'],
    };
  },
});
