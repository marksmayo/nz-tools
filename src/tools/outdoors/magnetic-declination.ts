import { fixed } from '../../lib/format';
import { compass } from '../../lib/geo';
import { defineTool } from '../../lib/types';

const wrap = (d: number) => ((d % 360) + 360) % 360;

export default defineTool({
  slug: 'magnetic-declination',
  category: 'outdoors',
  title: 'Magnetic to true bearing converter',
  summary: 'Convert a compass bearing to a map bearing, or the other way round, in New Zealand, and see how far off you would be without it.',
  keywords: ['magnetic declination nz', 'magnetic to true bearing', 'compass bearing to map topo50', 'grid magnetic angle nz'],
  inputs: {
    bearing: { type: 'number', label: 'Bearing', default: 90, min: 0, max: 360, suffix: 'degrees' },
    direction: { type: 'select', label: 'Convert', options: { toMap: 'Compass bearing to map bearing', toCompass: 'Map bearing to compass bearing' }, default: 'toMap' },
    angle: { type: 'number', label: 'Declination, east of north', default: 22, min: 0, max: 35, suffix: 'degrees', help: 'Estimate to replace. Read the grid-magnetic angle printed in the margin of your Topo50 map and adjust it for the years since.' },
    distance: { type: 'number', label: 'Distance to travel', default: 2, min: 0, max: 100, suffix: 'km' },
  },
  how: [
    'In New Zealand a compass points east of true north, so you add the declination to a compass bearing to get the map bearing, and subtract it to go from map to compass.',
    'The angle grows as you go south and changes slowly each year. Te Ara gives about 18 degrees in Northland and 25 degrees at Stewart Island for 2005. We have no confirmed 2026 table, so use your map or a current geomagnetic calculator.',
    'If you enter the grid-magnetic angle you get a grid bearing, which is what you need for Topo50 grid lines. If you enter true declination you get a true bearing.',
  ],
  sources: ['linz', 'te-ara'],
  run({ bearing, direction, angle, distance }) {
    const sign = direction === 'toMap' ? 1 : -1;
    const out = wrap(bearing + sign * angle);
    const off = 2 * distance * Math.sin((angle * Math.PI) / 360) * 1000;
    return {
      results: [
        { label: direction === 'toMap' ? 'Map bearing' : 'Compass bearing', value: `${fixed(out, 1)}°` },
        { label: 'Direction', value: compass(out) },
        { label: 'Bearing back', value: `${fixed(wrap(out + 180), 1)}°` },
        { label: 'How far off without converting', value: `${fixed(off, 0)} m` },
      ],
      tables: [{ caption: `Main directions with ${angle}° east`, head: ['Map bearing', 'Compass bearing'], rows: [0, 45, 90, 135, 180, 225, 270, 315].map((b) => [`${b}° ${compass(b)}`, `${fixed(wrap(b - angle), 1)}°`]) }],
      notes: ['Keep the compass away from phones, radios, trekking poles, vehicles and power lines. Some volcanic rock also pulls it off.', 'If your compass has an adjustable declination already set, do not convert as well.'],
    };
  },
});
