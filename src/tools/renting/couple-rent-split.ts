import { money, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'couple-rent-split',
  category: 'renting',
  title: 'Couple vs single flatmate rent split',
  summary: 'Find a fair share of rent and bills when a couple shares one room in a flat, and compare it with splitting per room or per person.',
  keywords: ['couple in flat rent split', 'how much should a couple pay in a flat', 'couple sharing room rent nz', 'flatting with a couple'],
  inputs: {
    rent: { type: 'number', label: 'Total weekly rent', default: 800, min: 1, max: 100_000, prefix: '$' },
    bills: { type: 'number', label: 'Weekly bills', default: 100, min: 0, max: 100_000, prefix: '$', help: 'Power, water, internet and shared groceries.' },
    singles: { type: 'number', label: 'Single flatmates with their own room', default: 2, min: 1, max: 12, integer: true },
    bedroom: { type: 'number', label: 'Share of rent that is for bedrooms', default: 50, min: 0, max: 100, suffix: '%', help: 'The rest pays for shared space. 50% is a starting point to agree on, not a rule.' },
  },
  how: [
    'The bedroom part of the rent is split per room, so the couple pays it once. The shared part and the bills are split per person, so the couple pays twice.',
    'This assumes one couple and rooms of about the same size. Use the room size splitter when the rooms differ.',
  ],
  run({ rent, bills, singles, bedroom }) {
    const rooms = singles + 1;
    const heads = singles + 2;
    const share = bedroom / 100;
    const single = (rent * share) / rooms + (rent * (1 - share) + bills) / heads;
    const couple = rent + bills - single * singles;
    const room = rent / rooms + bills / heads;
    const head = (rent + bills) / heads;
    const row = (name: string, one: number) => {
      const two = rent + bills - one * singles;
      return [name, money(one), money(two), money(two / 2)];
    };
    return {
      results: [
        { label: 'Couple pays together', value: money(couple) },
        { label: 'Each person in the couple', value: money(couple / 2) },
        { label: 'Each single flatmate', value: money(single) },
        { label: 'Single flatmate saves vs rent per room', value: money(room - single) },
      ],
      tables: [{
        caption: `Weekly cost for one couple and ${plural(singles, 'single flatmate')}`,
        head: ['Method', 'Single pays', 'Couple pays', 'Each in couple'],
        rows: [row('Room and shared space', single), row('Rent per room, bills per person', room), row('Everything per person', head)],
      }],
    };
  },
});
