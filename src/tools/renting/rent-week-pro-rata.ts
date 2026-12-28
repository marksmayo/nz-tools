import { addDays, diffDays, longDate } from '../../lib/dates';
import { money, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'rent-week-pro-rata',
  category: 'renting',
  title: 'Pro-rata rent for part weeks',
  summary: 'Work out rent for a part week at the start or end of a tenancy, counted by the day including both dates.',
  keywords: ['pro rata rent calculator nz', 'part week rent', 'daily rent calculator', 'final rent payment moving out'],
  inputs: {
    rent: { type: 'number', label: 'Rent', default: 600, min: 0, max: 100_000, prefix: '$' },
    per: { type: 'select', label: 'Rent is for', options: { '7': 'A week', '14': 'A fortnight', '28': 'Four weeks' }, default: '7' },
    from: { type: 'date', label: 'First day', default: '2027-02-03' },
    to: { type: 'date', label: 'Last day', default: '2027-02-14' },
  },
  how: [
    'Daily rent is the weekly rent divided by 7. Both the first and last day are counted, because the tenant has the home on both.',
    'If your rent is set by the calendar month, convert it to a weekly amount first with the rent converter.',
  ],
  sources: ['tenancy'],
  run({ rent, per, from, to }) {
    const days = diffDays(from, to) + 1;
    if (days < 1) throw new ToolError('The last day must be on or after the first day.');
    const daily = rent / Number(per);
    return {
      results: [
        { label: 'Rent to pay', value: money(daily * days) },
        { label: 'Days counted', value: plural(days, 'day') },
        { label: 'Made up of', value: `${plural(Math.floor(days / 7), 'full week')} and ${plural(days % 7, 'day')}` },
        { label: 'Daily rent', value: money(daily) },
        { label: 'Next rent starts', value: longDate(addDays(to, 1)) },
      ],
    };
  },
});
