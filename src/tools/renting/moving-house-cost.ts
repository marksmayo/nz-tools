import { fixed, money, num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'moving-house-cost',
  category: 'renting',
  title: 'Moving house cost calculator',
  summary: 'Compare hiring a truck and doing it yourself with paying movers, based on volume, distance and hourly rates.',
  keywords: ['moving house cost nz', 'movers cost nz', 'truck hire vs movers', 'furniture movers price'],
  inputs: {
    volume: { type: 'number', label: 'Amount to move', default: 30, min: 1, max: 300, suffix: 'm³', help: 'A one-bedroom flat is roughly 15 m³ and a three-bedroom house roughly 35 to 45 m³.' },
    distance: { type: 'number', label: 'Distance one way', default: 15, min: 0, max: 2500, suffix: 'km' },
    capacity: { type: 'number', label: 'Hire truck size', default: 16, min: 1, max: 100, suffix: 'm³' },
    hire: { type: 'number', label: 'Truck hire', default: 180, min: 0, max: 10_000, prefix: '$', suffix: 'a day' },
    perKm: { type: 'number', label: 'Fuel, km and road user charges', default: 0.9, min: 0, max: 20, prefix: '$', suffix: 'a km' },
    helpers: { type: 'number', label: 'Boxes, blankets and pizza for helpers', default: 120, min: 0, max: 10_000, prefix: '$' },
    crew: { type: 'number', label: 'Movers and truck', default: 200, min: 0, max: 10_000, prefix: '$', suffix: 'an hour' },
    speed: { type: 'number', label: 'Movers load and unload', default: 6, min: 0.5, max: 100, suffix: 'm³ an hour' },
  },
  how: [
    'Truck hire counts enough return trips to shift everything in one day of hire. Movers are charged for loading and unloading plus one return trip at an average of 50 km/h.',
    'All prices are estimates to replace with quotes. Ferry fares, stairs, storage, insurance and weekend rates are extra, and long-distance movers usually quote by volume rather than by the hour.',
  ],
  run({ volume, distance, capacity, hire, perKm, helpers, crew, speed }) {
    const trips = Math.ceil(volume / capacity);
    const km = trips * 2 * distance;
    const diy = hire + km * perKm + helpers;
    const hours = volume / speed + (2 * distance) / 50;
    const movers = hours * crew;
    return {
      results: [
        { label: 'Doing it yourself', value: money(diy, 0) },
        { label: 'Hiring movers', value: money(movers, 0) },
        { label: 'Cheaper option', value: diy <= movers ? `Yourself, by ${money(movers - diy, 0)}` : `Movers, by ${money(diy - movers, 0)}` },
        { label: 'Truck trips', value: `${plural(trips, 'return trip')}, ${num(km, 0)} km` },
        { label: 'Movers time', value: `${fixed(hours, 1)} hours` },
      ],
      charts: [{ type: 'bar', title: 'Cost to move', labels: ['Yourself', 'Movers'], format: 'money', series: [{ name: 'Cost', values: [diy, movers] }] }],
    };
  },
});
