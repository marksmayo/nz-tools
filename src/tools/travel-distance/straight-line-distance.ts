import { town, TOWN_OPTIONS, TOWNS } from '../../data/towns';
import { num } from '../../lib/format';
import { bearing, compass, distanceKm } from '../../lib/geo';
import { kmText, requireDifferent } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'straight-line-distance',
  category: 'travel-distance',
  title: 'As the crow flies distance',
  summary: 'Measure the straight-line distance and compass bearing between New Zealand towns, in kilometres, miles and nautical miles.',
  keywords: ['as the crow flies nz', 'straight line distance nz', 'bearing between towns', 'nautical miles nz'],
  inputs: {
    from: { type: 'select', label: 'From', options: TOWN_OPTIONS, default: 'wellington' },
    to: { type: 'select', label: 'To', options: TOWN_OPTIONS, default: 'christchurch' },
  },
  how: [
    'This is the great-circle distance, the shortest path over the surface of a sphere the size of the Earth, between the middle of each town.',
    'The bearing is measured clockwise from true north at the start. A magnetic compass in New Zealand points roughly 19 to 26 degrees east of true north, so subtract the local variation before you walk on it.',
  ],
  run({ from, to }) {
    requireDifferent(from, to);
    const a = town(from);
    const b = town(to);
    const km = distanceKm(a, b);
    const deg = bearing(a, b);
    const near = TOWNS.filter((t) => t.id !== from).map((t) => ({ t, km: distanceKm(a, t) })).sort((x, y) => x.km - y.km).slice(0, 8);
    return {
      results: [
        { label: 'Straight-line distance', value: kmText(km) },
        { label: 'In miles', value: `${num(km / 1.609344, 0)} miles` },
        { label: 'In nautical miles', value: `${num(km / 1.852, 0)} nm` },
        { label: 'Direction', value: compass(deg) },
        { label: 'True bearing', value: `${num(deg, 0)}°` },
      ],
      tables: [{ caption: `Towns closest to ${a.name}`, head: ['Town', 'Distance', 'Direction'], rows: near.map((n) => [n.t.name, kmText(n.km), compass(bearing(a, n.t))]) }],
    };
  },
});
