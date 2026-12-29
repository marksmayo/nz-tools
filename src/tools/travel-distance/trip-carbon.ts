import { town, TOWN_OPTIONS } from '../../data/towns';
import { distanceKm } from '../../lib/geo';
import { kgText, kmText, requireDifferent, ROAD_NOTE, route } from '../../lib/travel-distance';
import { defineTool, ToolError } from '../../lib/types';

const factor = (label: string, value: number, unit: string, help: string) =>
  ({ type: 'number', label, default: value, min: 0, max: 2, suffix: unit, help } as const);

export default defineTool({
  slug: 'trip-carbon',
  category: 'travel-distance',
  title: 'Car, bus, train or plane emissions',
  summary: 'Compare the carbon emissions of a New Zealand trip by petrol car, electric car, coach, train and plane for your group.',
  keywords: ['car vs plane emissions nz', 'bus carbon footprint', 'travel emissions nz', 'train or fly co2'],
  inputs: {
    from: { type: 'select', label: 'From', options: TOWN_OPTIONS, default: 'auckland' },
    to: { type: 'select', label: 'To', options: TOWN_OPTIONS, default: 'wellington' },
    people: { type: 'number', label: 'People in your group', default: 2, min: 1, max: 8, integer: true },
    car: factor('Petrol car', 0.2, 'kg per km', 'An estimate for the whole car, about 8 L/100 km.'),
    ev: factor('Electric car', 0.02, 'kg per km', 'An estimate for the whole car. It depends on how much power comes from renewables.'),
    bus: factor('Coach', 0.05, 'kg per person km', 'An estimate. A full coach is lower.'),
    train: factor('Train', 0.03, 'kg per person km', 'An estimate. Few towns have a passenger train.'),
    plane: factor('Plane', 0.115, 'kg per person km', 'Ministry for the Environment 2025 average for domestic flights as quoted by Climatiq, without high-altitude effects. Small planes are about three times higher.'),
  },
  how: [
    'A car makes the same emissions however many people are in it, so its figure is shared. Coach, train and plane figures are per seat, so they grow with your group.',
    'Car, coach and train use the road distance. The plane uses the straight-line distance. Ferry emissions are left out, so routes across Cook Strait are too low for car, coach and train. Swap in current factors from the Ministry for the Environment measuring emissions guide for reporting.',
  ],
  run({ from, to, people, car, ev, bus, train, plane }) {
    requireDifferent(from, to);
    const r = route(from, to);
    if (r.km === 0) throw new ToolError('This trip is all ferry, and ferry emissions are not included here. Choose a town further on.');
    const air = distanceKm(town(from), town(to));
    const modes: [string, number][] = [
      ['Petrol car', r.km * car], ['Electric car', r.km * ev], ['Coach', r.km * bus * people],
      ['Train', r.km * train * people], ['Plane', air * plane * people],
    ];
    const best = modes.reduce((a, b) => (b[1] < a[1] ? b : a));
    return {
      results: [
        { label: 'Lowest emissions', value: `${best[0]}, ${kgText(best[1])}` },
        ...modes.map(([label, kg]) => ({ label, value: `${kgText(kg)} CO2e` })),
        { label: 'Road distance', value: `About ${kmText(r.km)}` },
      ],
      charts: [{
        type: 'bar', title: 'Emissions for your group, one way', labels: modes.map((m) => m[0]), unit: 'kg CO2e',
        series: [{ name: 'Your group', values: modes.map((m) => m[1]) }],
      }],
      notes: r.ferries ? [ROAD_NOTE, 'This trip crosses Cook Strait. Ferry emissions are not included.'] : [ROAD_NOTE],
    };
  },
});
