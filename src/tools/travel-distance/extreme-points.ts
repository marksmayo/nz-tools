import { town, TOWN_OPTIONS } from '../../data/towns';
import { bearing, compass, distanceKm } from '../../lib/geo';
import { kmText, ROAD_NOTE, route } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

const POINTS = [
  ['Cape Reinga', -34.427, 172.677], ['Surville Cliffs (northernmost mainland)', -34.394, 173.007],
  ['East Cape (easternmost mainland)', -37.689, 178.548], ['Centre of New Zealand (Spooners Range)', -41.5, 172.833],
  ['West Cape (westernmost mainland)', -45.91, 166.43], ['Bluff', -46.6, 168.345],
  ['Slope Point (southernmost South Island)', -46.674, 169.003],
] as const;

export default defineTool({
  slug: 'extreme-points',
  category: 'travel-distance',
  title: 'Distance to New Zealand’s extremes',
  summary: 'See how far your town is from Cape Reinga, Bluff, East Cape, West Cape, Slope Point and the geographic centre of New Zealand.',
  keywords: ['distance to cape reinga', 'cape reinga to bluff distance', 'most easterly point nz', 'centre of new zealand'],
  inputs: { from: { type: 'select', label: 'Your town', options: TOWN_OPTIONS, default: 'auckland' } },
  how: [
    'Straight-line distances run from the middle of your town to the approximate position of each point. Road distances add about 111 km from Kaitaia to Cape Reinga and about 27 km from Invercargill to Bluff.',
    'Stewart Island and the outlying islands reach further south, east and north than the mainland points listed. The centre is the point in the Spooners Range near Nelson worked out from a survey of the land, not the monument on the hill in Nelson city. West Cape has no road.',
  ],
  run({ from }) {
    const here = town(from);
    const list = POINTS.map(([name, lat, lon]) => ({ name, km: distanceKm(here, { lat, lon }), dir: compass(bearing(here, { lat, lon })) }));
    const sorted = [...list].sort((a, b) => a.km - b.km);
    const north = route(from, 'kaitaia');
    const south = route(from, 'invercargill');
    return {
      results: [
        { label: 'Closest extreme', value: sorted[0].name },
        { label: 'Furthest extreme', value: sorted[sorted.length - 1].name },
        { label: 'Straight line to Cape Reinga', value: kmText(list[0].km) },
        { label: 'Straight line to Bluff', value: kmText(list[5].km) },
        { label: 'Road to Cape Reinga', value: `About ${kmText(north.km + 111)}${north.ferries ? ' plus the ferry' : ''}` },
        { label: 'Road to Bluff', value: `About ${kmText(south.km + 27)}${south.ferries ? ' plus the ferry' : ''}` },
      ],
      tables: [{ caption: 'Straight-line distances', head: ['Point', 'Distance', 'Direction'], rows: sorted.map((p) => [p.name, kmText(p.km), p.dir]) }],
      notes: [ROAD_NOTE],
    };
  },
});
