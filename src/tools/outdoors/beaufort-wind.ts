import { fixed, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Lowest speed in knots, name, sea, land. */
const SCALE = [
  [0, 'Calm', 'Sea like a mirror', 'Smoke rises straight up'],
  [1, 'Light air', 'Ripples', 'Smoke drifts'],
  [4, 'Light breeze', 'Small wavelets', 'Wind felt on your face, leaves rustle'],
  [7, 'Gentle breeze', 'Large wavelets, a few whitecaps', 'Leaves and twigs move all the time'],
  [11, 'Moderate breeze', 'Small waves, frequent whitecaps', 'Dust and loose paper lift'],
  [17, 'Fresh breeze', 'Moderate waves, many whitecaps', 'Small trees sway'],
  [22, 'Strong breeze', 'Large waves, some spray', 'Large branches move, umbrellas are hard to use'],
  [28, 'Near gale', 'Sea heaps up, foam blows in streaks', 'Whole trees move, walking is hard'],
  [34, 'Gale', 'Moderately high waves, crests break', 'Twigs snap off'],
  [41, 'Strong gale', 'High waves, spray cuts visibility', 'Slight damage to buildings'],
  [48, 'Storm', 'Very high waves, sea looks white', 'Trees uprooted'],
  [56, 'Violent storm', 'Exceptionally high waves', 'Widespread damage'],
  [64, 'Hurricane force', 'Air filled with foam and spray', 'Severe damage'],
] as const;
/** Knots in one of each unit. */
const UNIT = { knots: 1, kmh: 1 / 1.852, ms: 3600 / 1852 } as const;

export default defineTool({
  slug: 'beaufort-wind',
  category: 'outdoors',
  title: 'Beaufort wind scale converter',
  summary: 'Convert wind speed between knots, km/h and metres a second, and see the Beaufort force with what it looks like on land and sea.',
  keywords: ['beaufort scale', 'knots to kmh wind', 'wind speed converter nz', 'gale force wind knots'],
  inputs: {
    speed: { type: 'number', label: 'Wind speed', default: 25, min: 0, max: 300 },
    unit: { type: 'select', label: 'Unit', options: { knots: 'Knots', kmh: 'Kilometres an hour', ms: 'Metres a second' }, default: 'knots' },
  },
  how: ['1 knot is 1.852 km/h. The speed is rounded to the nearest knot, then matched to the Beaufort scale, which uses average wind over 10 minutes.', 'New Zealand marine forecasts are in knots and land forecasts are in km/h.'],
  run({ speed, unit }) {
    const kn = speed * UNIT[unit];
    const force = SCALE.filter(([from]) => Math.round(kn) >= from).length - 1;
    const [, name, sea, land] = SCALE[force];
    return {
      results: [
        { label: 'Beaufort force', value: `Force ${force}: ${name}` },
        { label: 'Knots', value: `${fixed(kn, 1)} kn` },
        { label: 'Kilometres an hour', value: `${fixed(kn * 1.852, 1)} km/h` },
        { label: 'Metres a second', value: `${fixed((kn * 1852) / 3600, 1)} m/s` },
        { label: 'At sea', value: sea },
        { label: 'On land', value: land },
      ],
      tables: [{
        caption: 'Beaufort scale', head: ['Force', 'Name', 'Knots', 'km/h'],
        rows: SCALE.map(([from, n], i) => [String(i), n, i === 12 ? `${from} or more` : `${from} to ${SCALE[i + 1][0] - 1}`, `from ${num(from * 1.852, 0)}`]),
      }],
      notes: ['Gusts are often about 50% stronger than the average wind. Small boats can be in trouble well below gale force, so check the marine forecast and your own limits.'],
    };
  },
});
