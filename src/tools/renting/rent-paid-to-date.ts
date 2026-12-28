import { addDays, diffDays, longDate } from '../../lib/dates';
import { money, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rent-paid-to-date',
  category: 'renting',
  title: 'Rent paid-to date calculator',
  summary: 'Turn the total rent paid since a start date into the exact day the rent is paid up to, plus any part-day credit.',
  keywords: ['rent paid to date calculator', 'rent paid up to', 'rent ledger nz', 'rent payment tracker'],
  inputs: {
    start: { type: 'date', label: 'First day the rent covers', default: '2026-11-02' },
    rent: { type: 'number', label: 'Weekly rent', default: 600, min: 1, max: 100_000, prefix: '$' },
    paid: { type: 'number', label: 'Total rent paid since then', default: 4800, min: 0, max: 1_000_000, prefix: '$' },
    today: { type: 'date', label: 'Compare with', default: 'today' },
  },
  how: [
    'Total rent paid is divided by the daily rent, which is one seventh of the weekly rent. Whole days move the paid-to date forward and the rest is shown as credit.',
    'If the rent changed, start from the day the new rent began and count only payments for that period. Do not include bond.',
  ],
  sources: ['tenancy'],
  run({ start, rent, paid, today }) {
    const days = Math.floor((paid * 7) / rent + 1e-9);
    const paidTo = addDays(start, days - 1);
    const ahead = diffDays(today, paidTo);
    return {
      results: [
        { label: 'Rent is paid up to and including', value: longDate(paidTo) },
        { label: 'Days covered', value: plural(days, 'day') },
        { label: 'Left over as credit', value: money(paid - (days * rent) / 7) },
        { label: 'Position on the comparison date', value: ahead >= 0 ? `Up to date, ${plural(ahead, 'day')} ahead` : `${plural(-ahead, 'day')} behind` },
        { label: 'Next payment due', value: longDate(addDays(paidTo, 1)) },
      ],
    };
  },
});
