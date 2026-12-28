import { metresPerSecond } from '../../lib/driving';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const SECONDS = { good: 2, poor: 4 } as const;

export default defineTool({
  slug: 'following-distance',
  category: 'driving',
  title: 'Two-second rule distance',
  summary: 'Turn the two-second or four-second rule into metres at your speed, and check whether the gap you leave is long enough.',
  keywords: ['two second rule nz', 'safe following distance', 'four second rule wet weather'],
  inputs: {
    speed: { type: 'number', label: 'Speed', default: 100, min: 5, max: 200, suffix: 'km/h' },
    conditions: { type: 'select', label: 'Conditions', options: { good: 'Good: two seconds', poor: 'Wet, icy, dark or towing: four seconds' }, default: 'good' },
    gap: { type: 'number', label: 'Gap you usually leave', default: 30, min: 0, max: 500, suffix: 'm', help: 'A car is about 4 to 5 metres long.' },
  },
  how: ['Speed in km/h divided by 3.6 gives metres a second. Two seconds of travel is the least gap in good conditions, and four seconds when it is wet, slippery or you are towing.', 'On the road, pick a sign. When the vehicle ahead passes it, count "one thousand and one, one thousand and two". You should not reach the sign before you finish.'],
  sources: ['nzta-roadcode'],
  run({ speed, conditions, gap }) {
    const ms = metresPerSecond(speed);
    const need = ms * SECONDS[conditions];
    const speeds = [30, 50, 60, 80, 100, 110];
    return {
      results: [
        { label: 'Gap to leave', value: `${num(need, 0)} m` },
        { label: 'Your gap in time', value: `${num(gap / ms, 1)} seconds` },
        { label: 'Is it enough?', value: gap >= need ? 'Yes' : `No, ${num(need - gap, 0)} m short` },
        { label: 'Car lengths', value: `About ${num(need / 4.5, 0)}` },
      ],
      tables: [{ caption: 'Gap by speed', head: ['Speed', 'Two seconds', 'Four seconds'], rows: speeds.map((s) => [`${s} km/h`, `${num(metresPerSecond(s) * 2, 0)} m`, `${num(metresPerSecond(s) * 4, 0)} m`]) }],
    };
  },
});
