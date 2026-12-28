import { town, TOWN_OPTIONS } from '../../data/towns';
import { hm, money } from '../../lib/format';
import { domesticFlightMinutes, kmText, requireDifferent, ROAD_NOTE, route } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'drive-or-fly',
  category: 'travel-distance',
  title: 'Drive or fly calculator',
  summary: 'Compare the total cost and door-to-door time of driving or flying between two New Zealand towns for one person or a group.',
  keywords: ['drive or fly nz', 'cheaper to drive or fly auckland wellington', 'domestic flight vs driving', 'door to door travel time'],
  inputs: {
    from: { type: 'select', label: 'From', options: TOWN_OPTIONS, default: 'auckland' },
    to: { type: 'select', label: 'To', options: TOWN_OPTIONS, default: 'wellington' },
    people: { type: 'number', label: 'People travelling', default: 2, min: 1, max: 12, integer: true },
    perKm: { type: 'number', label: 'Cost of driving', default: 0.3, min: 0.01, max: 5, prefix: '$', suffix: 'a km', help: 'An estimate for fuel and some wear. Fuel alone at 8 L/100 km and $3 a litre is $0.24.' },
    ferry: { type: 'number', label: 'Ferry fare for the car and everyone in it', default: 400, min: 0, max: 5000, prefix: '$', help: 'An estimate. Only used when the route crosses Cook Strait.' },
    airfare: { type: 'number', label: 'Airfare for each person', default: 150, min: 0, max: 5000, prefix: '$', help: 'An estimate, one way with the bags you need.' },
    transfers: { type: 'number', label: 'Airport transfers for the group', default: 80, min: 0, max: 2000, prefix: '$', help: 'Both ends added together.' },
    ground: { type: 'number', label: 'Time getting to, through and from airports', default: 150, min: 0, max: 1440, integer: true, suffix: 'min' },
    breaks: { type: 'number', label: 'Breaks for every 2 hours of driving', default: 15, min: 0, max: 120, integer: true, suffix: 'min' },
  },
  how: [
    'Driving time is the typical road time plus your breaks, plus about 4 h 30 min for the ferry and check-in when the route crosses Cook Strait. All costs are one way.',
    'Flying time is estimated as 30 minutes plus the straight-line distance at 500 km/h, plus your airport time. It assumes both towns have an airport with a direct flight. Many regional trips need a connection, so check the timetable.',
  ],
  sources: ['tourism-nz-distances'],
  run({ from, to, people, perKm, ferry, airfare, transfers, ground, breaks }) {
    requireDifferent(from, to);
    const r = route(from, to);
    const driveCost = r.km * perKm + r.ferries * ferry;
    const driveMin = r.total + Math.floor(r.min / 120) * breaks;
    const flyCost = people * airfare + transfers;
    const flyMin = domesticFlightMinutes(town(from), town(to)) + ground;
    return {
      results: [
        { label: 'Cheaper', value: `${driveCost <= flyCost ? 'Driving' : 'Flying'} by ${money(Math.abs(driveCost - flyCost))}` },
        { label: 'Faster', value: `${driveMin <= flyMin ? 'Driving' : 'Flying'} by ${hm(Math.abs(driveMin - flyMin))}` },
        { label: 'Driving cost', value: money(driveCost) },
        { label: 'Flying cost', value: money(flyCost) },
        { label: 'Driving time door to door', value: hm(driveMin) },
        { label: 'Flying time door to door', value: hm(flyMin) },
        { label: 'Road distance', value: `About ${kmText(r.km)}` },
      ],
      charts: [{
        type: 'line', title: 'One-way cost by number of people', labels: ['1', '2', '3', '4', '5', '6'], xLabel: 'People', format: 'money',
        series: [
          { name: 'Driving', values: Array(6).fill(driveCost) },
          { name: 'Flying', values: [1, 2, 3, 4, 5, 6].map((n) => n * airfare + transfers) },
        ],
      }],
      notes: [ROAD_NOTE],
    };
  },
});
