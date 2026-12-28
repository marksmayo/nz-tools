import { fixed, num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const SCALE = { s25: 25_000, s50: 50_000, s250: 250_000 } as const;

export default defineTool({
  slug: 'map-scale',
  category: 'outdoors',
  title: 'Topo50 map distance and gradient calculator',
  summary: 'Turn centimetres on a Topo50 or other map into kilometres on the ground, and contour lines into climb and steepness.',
  keywords: ['topo50 scale', 'map distance calculator', '1:50000 cm to km', 'gradient from contour lines'],
  inputs: {
    cm: { type: 'number', label: 'Distance on the map', default: 4, min: 0.1, max: 200, suffix: 'cm', help: 'Follow the bends with a piece of string.' },
    scale: { type: 'select', label: 'Map scale', options: { s25: '1:25,000', s50: '1:50,000 (Topo50)', s250: '1:250,000 (Topo250)' }, default: 's50' },
    contours: { type: 'number', label: 'Contour lines crossed', default: 15, min: 0, max: 500, integer: true },
    interval: { type: 'number', label: 'Height between contours', default: 20, min: 1, max: 200, suffix: 'm', help: 'Topo50 uses 20 m. Check the map margin.' },
  },
  how: ['On a 1:50,000 map 1 cm is 500 m on the ground. Each contour crossed is one step of height, so the climb is lines crossed multiplied by the contour interval.', 'Gradient is climb divided by map distance. The slope distance is the length along the hill itself.'],
  sources: ['linz'],
  run({ cm, scale, contours, interval }) {
    const metres = (cm * SCALE[scale]) / 100;
    const climb = contours * interval;
    const slope = (Math.atan(climb / metres) * 180) / Math.PI;
    return {
      results: [
        { label: 'Distance on the ground', value: `${fixed(metres / 1000)} km` },
        { label: 'Height change', value: `${num(climb, 0)} m` },
        { label: 'Gradient', value: pct((climb / metres) * 100, 1) },
        { label: 'Slope angle', value: `${fixed(slope, 1)}°` },
        { label: 'Distance along the slope', value: `${fixed(Math.hypot(metres, climb) / 1000)} km` },
      ],
      notes: [
        'This is the average slope. Short bluffs can hide between contour lines, and tracks wind more than the map shows, so allow 10 to 20% more distance.',
        slope >= 25 ? 'Slopes from about 25 degrees can avalanche when there is snow. Check the NZ Avalanche Advisory and get training.' : 'Even gentle ground can sit below steep avalanche slopes in winter, so look at what is above you too.',
      ],
    };
  },
});
