import { town, TOWN_OPTIONS } from '../../data/towns';
import { hm, money, num } from '../../lib/format';
import { FERRY_NOTE, findTown, kmText, ROAD_NOTE, route } from '../../lib/travel-distance';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'road-trip-planner',
  category: 'travel-distance',
  title: 'Road trip planner',
  summary: 'Plan a New Zealand road trip with several stops and see the distance, driving time and fuel cost for each leg and in total.',
  keywords: ['nz road trip planner', 'south island itinerary distances', 'road trip fuel cost nz', 'multi stop route nz'],
  inputs: {
    start: { type: 'select', label: 'Start', options: TOWN_OPTIONS, default: 'christchurch' },
    stops: { type: 'textarea', label: 'Stops in order', default: 'Timaru\nWānaka\nQueenstown', help: 'One town per line. Macrons are optional.' },
    back: { type: 'checkbox', label: 'Return to the start', default: true },
    use: { type: 'number', label: 'Fuel use', default: 8, min: 1, max: 40, suffix: 'L/100 km', help: 'An estimate. Use your own car if you know it.' },
    price: { type: 'number', label: 'Fuel price', default: 3, min: 0.5, max: 10, prefix: '$', suffix: 'a litre', help: 'An estimate. Replace it with the price at your pump.' },
    hours: { type: 'number', label: 'Most driving in a day', default: 5, min: 1, max: 12, suffix: 'hours' },
  },
  how: [
    'Each leg uses the quickest road route between towns. Fuel is the distance times your fuel use, times the price per litre.',
    'Driving days divides total driving time by the most you want to drive in a day, rounded up. Ferry fares and road user charges are not included.',
  ],
  sources: ['tourism-nz-distances'],
  run({ start, stops, back, use, price, hours }) {
    const ids = [start, ...stops.split(/[\n,]/).filter((s) => s.trim()).map((s) => findTown(s).id), ...(back ? [start] : [])];
    const legs = ids.slice(1).map((to, i) => ({ from: ids[i], to, ...route(ids[i], to) }));
    if (legs.some((l) => l.from === l.to)) throw new ToolError('Two stops in a row are the same town. Remove one of them.');
    const km = legs.reduce((t, l) => t + l.km, 0);
    const min = legs.reduce((t, l) => t + l.min, 0);
    const ferries = legs.reduce((t, l) => t + l.ferries, 0);
    const fuel = (d: number) => (d * use * price) / 100;
    return {
      results: [
        { label: 'Total distance', value: `About ${kmText(km)}` },
        { label: 'Total driving time', value: `About ${hm(min)}` },
        { label: 'Fuel cost', value: money(fuel(km)) },
        { label: 'Fuel needed', value: `${num((km * use) / 100, 1)} L` },
        { label: 'Driving days needed', value: num(Math.ceil(min / 60 / hours)) },
        { label: 'Cook Strait crossings', value: num(ferries) },
      ],
      tables: [{
        caption: 'Leg by leg', head: ['Leg', 'Distance', 'Driving time', 'Fuel'],
        rows: legs.map((l) => [`${town(l.from).name} to ${town(l.to).name}${l.ferries ? ' (ferry)' : ''}`, kmText(l.km), hm(l.min), money(fuel(l.km))]),
      }],
      notes: ferries ? [ROAD_NOTE, FERRY_NOTE] : [ROAD_NOTE],
    };
  },
});
