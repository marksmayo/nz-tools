import { money } from '../../lib/format';
import { TENANCY } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'bond-calculator',
  category: 'renting',
  title: 'Bond and move-in cost calculator',
  summary: 'Add up the bond, rent in advance and moving costs you need before you get the keys, within the legal limits.',
  keywords: ['bond calculator nz', 'how much bond for rental', 'rent in advance nz', 'move in costs rental'],
  inputs: {
    rent: { type: 'number', label: 'Weekly rent', default: 600, min: 1, max: 100_000, prefix: '$' },
    bondWeeks: { type: 'number', label: 'Bond', default: 4, min: 0, max: 4, suffix: 'weeks of rent', help: 'Four weeks is the legal maximum.' },
    advance: { type: 'select', label: 'Rent in advance', options: { '1': '1 week', '2': '2 weeks (maximum)' }, default: '2' },
    petWeeks: { type: 'number', label: 'Pet bond', default: 0, min: 0, max: 2, suffix: 'weeks of rent', help: 'Only if you are keeping a pet. Two weeks is the legal maximum.' },
    other: { type: 'number', label: 'Moving and connection costs', default: 500, min: 0, max: 100_000, prefix: '$' },
    refund: { type: 'number', label: 'Bond you expect back', default: 0, min: 0, max: 100_000, prefix: '$', help: 'From your last rental. It often arrives after you need the new bond.' },
  },
  how: [
    'A landlord can ask for a general bond of up to 4 weeks of rent, a pet bond of up to 2 weeks, and up to 2 weeks of rent in advance.',
    'Bonds must be lodged with Tenancy Services. These limits are for standard residential tenancies: boarding houses and flatmates who are not on the tenancy agreement have different rules.',
  ],
  sources: ['tenancy'],
  run({ rent, bondWeeks, advance, petWeeks, other, refund }) {
    const bond = rent * bondWeeks;
    const pet = rent * petWeeks;
    const ahead = rent * Number(advance);
    const total = bond + pet + ahead + other;
    return {
      results: [
        { label: 'Needed to move in', value: money(total) },
        { label: 'Bond', value: money(bond) },
        { label: 'Pet bond', value: money(pet) },
        { label: 'Rent in advance', value: money(ahead) },
        { label: 'Cost once your old bond is back', value: money(total - refund) },
        { label: 'Most a landlord can ask for upfront', value: money(rent * (TENANCY.bondWeeks + 2 + petWeeks)) },
      ],
    };
  },
});
