import { money } from '../../lib/format';
import { TENANCY } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'pet-bond',
  category: 'renting',
  title: 'Pet bond calculator',
  summary: 'Check whether a pet bond can be charged, the most it can be, and the top-up after a rent increase.',
  keywords: ['pet bond nz', 'pet bond calculator', 'renting with pets nz', 'pet bond rules december 2025'],
  inputs: {
    rent: { type: 'number', label: 'Weekly rent', default: 600, min: 1, max: 100_000, prefix: '$' },
    pet: { type: 'select', label: 'Your pet', options: { new: 'New pet, needs consent', old: 'Allowed before 1 December 2025', none: 'No pet' }, default: 'new' },
    asked: { type: 'number', label: 'Pet bond the landlord asked for', default: 1200, min: 0, max: 100_000, prefix: '$' },
    bond: { type: 'number', label: 'General bond already paid', default: 2400, min: 0, max: 400_000, prefix: '$' },
    newRent: { type: 'number', label: 'Weekly rent after an increase', default: 630, min: 1, max: 100_000, prefix: '$', help: 'Use the same rent if it is not changing.' },
  },
  how: [
    'From 1 December 2025 a landlord can ask for a pet bond of up to 2 weeks of rent on top of the general bond of up to 4 weeks. It covers the tenancy, not each pet.',
    'A pet bond cannot be charged for a pet that was lawfully allowed before that date, or when no pet is kept. Landlords need a reasonable ground to refuse a new pet.',
    'A pet bond can be topped up when the rent rises. Tenants are liable for pet damage beyond fair wear and tear. Contact Tenancy Services about disability assist dogs or a dispute.',
  ],
  sources: ['tenancy'],
  run({ rent, pet, asked, bond, newRent }) {
    const weeks = pet === 'new' ? TENANCY.petBondWeeks : 0;
    const most = rent * weeks;
    const charged = Math.min(asked, most);
    return {
      results: [
        { label: 'Most the pet bond can be', value: money(most) },
        { label: 'Asked for above the limit', value: money(asked - charged) },
        { label: 'Total bond held', value: money(bond + charged) },
        { label: 'Pet bond top-up allowed after the increase', value: money(Math.max(0, newRent * weeks - charged)) },
      ],
      notes: [{
        new: 'Get consent in writing before the pet moves in. The landlord can add reasonable conditions.',
        old: 'No pet bond can be charged for this pet.',
        none: 'No pet bond can be charged when no pet is kept. A landlord who does could face a penalty.',
      }[pet]],
    };
  },
});
