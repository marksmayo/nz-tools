import { metresPerSecond } from '../../lib/driving';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const GRIP = { dry: 0.7, wet: 0.45, gravel: 0.35, ice: 0.1 } as const;

export default defineTool({
  slug: 'stopping-distance',
  category: 'driving',
  title: 'Stopping distance calculator',
  summary: 'See how far your car travels before it stops at any speed on dry, wet, gravel or icy roads, split into reaction and braking.',
  keywords: ['stopping distance calculator', 'braking distance 100 km/h', 'stopping distance wet road nz'],
  inputs: {
    speed: { type: 'number', label: 'Speed', default: 100, min: 5, max: 200, suffix: 'km/h' },
    surface: { type: 'select', label: 'Road', options: { dry: 'Dry seal', wet: 'Wet seal', gravel: 'Gravel', ice: 'Ice' }, default: 'dry' },
    reaction: { type: 'number', label: 'Reaction time', default: 1.5, min: 0.5, max: 5, suffix: 'seconds', help: '1.5 is a common planning figure. Tired or distracted drivers take longer.' },
  },
  how: [
    'Reaction distance is your speed times your reaction time. Braking distance is speed squared divided by twice the grip times gravity (9.81).',
    'Grip values are 0.7 dry, 0.45 wet, 0.35 gravel and 0.1 ice. They are typical figures for good tyres on a flat road, so allow more for worn tyres, hills or towing.',
  ],
  run({ speed, surface, reaction }) {
    const react = (kmh: number) => metresPerSecond(kmh) * reaction;
    const brake = (kmh: number) => metresPerSecond(kmh) ** 2 / (2 * GRIP[surface] * 9.81);
    const total = react(speed) + brake(speed);
    const speeds = [30, 50, 60, 80, 100, 110];
    return {
      results: [
        { label: 'Total stopping distance', value: `${num(total, 0)} m` },
        { label: 'Before you brake', value: `${num(react(speed), 0)} m` },
        { label: 'While braking', value: `${num(brake(speed), 0)} m` },
        { label: 'Time to stop', value: `${num(reaction + metresPerSecond(speed) / (GRIP[surface] * 9.81), 1)} seconds` },
        { label: 'Extra distance for 10 km/h more', value: `${num(react(speed + 10) + brake(speed + 10) - total, 0)} m` },
      ],
      charts: [{
        type: 'stacked', title: 'Stopping distance by speed', labels: speeds.map(String), xLabel: 'km/h', unit: 'm',
        series: [{ name: 'Reaction', values: speeds.map(react) }, { name: 'Braking', values: speeds.map(brake) }],
      }],
      notes: ['An estimate for understanding risk. Do not use it to judge a safe gap while driving: use the two-second rule, or four seconds in poor conditions.'],
    };
  },
});
