import { money } from '../../lib/format';
import { sum } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'furnish-a-flat',
  category: 'renting',
  title: 'Furnish a flat budget',
  summary: 'Budget to furnish a flat room by room, compare new with second-hand, and get a checklist of what each room needs.',
  keywords: ['cost to furnish a flat nz', 'first flat checklist', 'second hand furniture budget', 'flatting checklist nz'],
  inputs: {
    bedrooms: { type: 'number', label: 'Bedrooms to furnish', default: 1, min: 0, max: 10, integer: true },
    bedroom: { type: 'number', label: 'Each bedroom, new', default: 1200, min: 0, max: 100_000, prefix: '$', help: 'All prices are estimates to replace with ones you have seen.' },
    lounge: { type: 'number', label: 'Lounge, new', default: 2000, min: 0, max: 100_000, prefix: '$' },
    kitchen: { type: 'number', label: 'Kitchen, new', default: 1800, min: 0, max: 100_000, prefix: '$' },
    laundry: { type: 'number', label: 'Laundry and bathroom, new', default: 1000, min: 0, max: 100_000, prefix: '$' },
    used: { type: 'number', label: 'Second-hand price', default: 35, min: 0, max: 100, suffix: '% of new' },
    share: { type: 'number', label: 'Share you will buy second-hand', default: 60, min: 0, max: 100, suffix: '%' },
    people: { type: 'number', label: 'Flatmates sharing the cost', default: 1, min: 1, max: 12, integer: true },
  },
  how: [
    'New prices are added up, then the share you plan to buy second-hand is repriced at the percentage you set.',
    'Buy the mattress, smoke alarm and electric blankets new. Check second-hand heaters and appliances for damage and recalls.',
  ],
  run({ bedrooms, bedroom, lounge, kitchen, laundry, used, share, people }) {
    const rooms: [string, number, string][] = [
      ['Bedrooms', bedrooms * bedroom, 'Bed, mattress, bedding, drawers, lamp'],
      ['Lounge', lounge, 'Couch, coffee table, TV, heater, rug'],
      ['Kitchen', kitchen, 'Fridge, microwave, kettle, pots, plates, cutlery'],
      ['Laundry and bathroom', laundry, 'Washing machine, clothes rack, towels, vacuum'],
    ];
    const total = sum(rooms.map(([, v]) => v));
    const cheap = used / 100;
    const mix = 1 - (share / 100) * (1 - cheap);
    return {
      results: [
        { label: 'Your budget', value: money(total * mix, 0) },
        { label: 'All new', value: money(total, 0) },
        { label: 'All second-hand', value: money(total * cheap, 0) },
        { label: 'Saved with your mix', value: money(total * (1 - mix), 0) },
        { label: 'Each person pays', value: money((total * mix) / people, 0) },
      ],
      tables: [{ caption: 'Checklist by room', head: ['Room', 'New', 'Second-hand', 'What you need'], rows: rooms.map(([n, v, list]) => [n, money(v, 0), money(v * cheap, 0), list]) }],
      charts: [{
        type: 'bar', title: 'Cost by room', labels: rooms.map(([n]) => n), format: 'money',
        series: [{ name: 'New', values: rooms.map(([, v]) => v) }, { name: 'Second-hand', values: rooms.map(([, v]) => v * cheap) }],
      }],
    };
  },
});
