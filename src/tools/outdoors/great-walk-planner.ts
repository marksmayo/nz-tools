import { money, num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const WALKS = {
  abel: ['Abel Tasman Coast Track', 60, 3, 5], heaphy: ['Heaphy Track', 78, 4, 6], hump: ['Hump Ridge Track', 61, 3, 3],
  kepler: ['Kepler Track', 60, 3, 4], milford: ['Milford Track', 53.5, 4, 4], paparoa: ['Paparoa Track', 55, 3, 3],
  rakiura: ['Rakiura Track', 32, 3, 3], routeburn: ['Routeburn Track', 33, 2, 4],
  tongariro: ['Tongariro Northern Circuit', 43, 3, 4], waikaremoana: ['Lake Waikaremoana Track', 46, 3, 4],
  whanganui: ['Whanganui Journey (paddling)', 145, 5, 5],
} as const satisfies Record<string, readonly [string, number, number, number]>;

export default defineTool({
  slug: 'great-walk-planner',
  category: 'outdoors',
  title: 'Great Walk planner',
  summary: 'Compare the Great Walks, see how far you would go each day, and add up hut fees and transport for your group.',
  keywords: ['great walks nz cost', 'milford track cost', 'great walk distance and days', 'routeburn track hut fees'],
  inputs: {
    walk: { type: 'select', label: 'Great Walk', options: { abel: 'Abel Tasman Coast Track', heaphy: 'Heaphy Track', hump: 'Hump Ridge Track', kepler: 'Kepler Track', milford: 'Milford Track', paparoa: 'Paparoa Track', rakiura: 'Rakiura Track', routeburn: 'Routeburn Track', tongariro: 'Tongariro Northern Circuit', waikaremoana: 'Lake Waikaremoana Track', whanganui: 'Whanganui Journey (paddling)' }, default: 'routeburn' },
    days: { type: 'number', label: 'Days', default: 3, min: 1, max: 10, integer: true, suffix: 'days' },
    adults: { type: 'number', label: 'Adults', default: 2, min: 1, max: 20, integer: true },
    children: { type: 'number', label: 'Children and youth', default: 0, min: 0, max: 20, integer: true },
    fee: { type: 'number', label: 'Adult hut or campsite fee', default: 88, min: 0, max: 1000, prefix: '$', suffix: 'a night', help: 'Estimate to replace. $88 was the peak-season Routeburn hut fee for New Zealanders in 2025/26. Fees differ by track, season and residency, so use the price in the DOC booking system.' },
    transport: { type: 'number', label: 'Transport', default: 150, min: 0, max: 5000, prefix: '$', suffix: 'a person', help: 'Estimate to replace with shuttle, boat or water taxi quotes.' },
  },
  how: [
    'Nights are one fewer than days. Children and youth are charged half the adult hut fee, which is how DOC prices most huts.',
    'Track lengths are rounded and the usual number of days is a guide. Side trips add distance. Check the DOC page for your track before you book.',
  ],
  sources: ['doc'],
  run({ walk, days, adults, children, fee, transport }) {
    const [name, km, min, max] = WALKS[walk];
    const nights = days - 1;
    const huts = nights * fee * (adults + children / 2);
    const travel = transport * (adults + children);
    const usual = (a: number, b: number) => (a === b ? `${a} days` : `${a} to ${b} days`);
    return {
      results: [
        { label: 'Total for the group', value: money(huts + travel, 0) },
        { label: 'Cost per person', value: money((huts + travel) / (adults + children), 0) },
        { label: 'Hut fees', value: money(huts, 0) },
        { label: 'Nights', value: plural(nights, 'night') },
        { label: 'Average distance a day', value: `${num(km / days, 1)} km` },
        { label: 'Your pace', value: days < min ? 'Faster than usual' : days > max ? 'Slower than usual' : 'Usual time' },
      ],
      tables: [{
        caption: 'Great Walks at a glance', head: ['Walk', 'Distance', 'Usual time', `Per day over ${plural(days, 'day')}`],
        rows: Object.values(WALKS).map(([n, d, a, b]) => [n, `${d} km`, usual(a, b), `${num(d / days, 1)} km`]),
      }],
      notes: [
        `${name} usually takes ${usual(min, max)}. Hut spacing, not only distance, decides where you can stop.`,
        'Food, gear, parking and flights are not included. Outside the Great Walks season some tracks have avalanche risk, no bridges and few services.',
      ],
    };
  },
});
