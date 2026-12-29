import { town, TOWN_OPTIONS } from '../../data/towns';
import { hm, num } from '../../lib/format';
import { FERRY_NOTE, kmText, requireDifferent, ROAD_NOTE, route } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'driving-distance',
  category: 'travel-distance',
  title: 'Driving distance between NZ towns',
  summary: 'Find the approximate road distance and driving time between New Zealand towns, with the route town by town and the Cook Strait ferry.',
  keywords: ['driving distance nz', 'distance between towns nz', 'auckland to wellington drive time', 'nz travel times'],
  inputs: {
    from: { type: 'select', label: 'From', options: TOWN_OPTIONS, default: 'auckland' },
    to: { type: 'select', label: 'To', options: TOWN_OPTIONS, default: 'wellington' },
  },
  how: [
    'We hold highway distances and typical drive times between neighbouring towns, and pick the quickest path through them. Long routes were checked against published distance charts and agree within about 5%.',
    'The Queenstown to Wānaka leg uses the Crown Range road. Going through Cromwell is about 35 km longer and easier in winter.',
  ],
  sources: ['tourism-nz-distances'],
  run({ from, to }) {
    requireDifferent(from, to);
    const r = route(from, to);
    return {
      results: [
        { label: 'Driving distance', value: r.km ? `About ${kmText(r.km)}` : 'None: the ferry goes the whole way' },
        ...(r.km ? [
          { label: 'Driving time without stops', value: `About ${hm(r.min)}` },
          { label: 'Average speed', value: `${num((r.km / r.min) * 60, 0)} km/h` },
        ] : []),
        { label: 'Cook Strait ferry', value: r.ferries ? 'Yes, 1 crossing' : 'Not needed' },
        { label: 'Total time with ferry and check-in', value: `About ${hm(r.total)}` },
      ],
      tables: [{
        caption: 'Route', head: ['Leg', 'Distance', 'Time'],
        rows: r.legs.map((l) => [`${town(l.from).name} to ${town(l.to).name}`, l.ferry ? 'Ferry' : kmText(l.km), l.ferry ? '3 h 30 min + 1 h check-in' : hm(l.min)]),
      }],
      notes: r.ferries ? [ROAD_NOTE, FERRY_NOTE] : [ROAD_NOTE],
    };
  },
});
