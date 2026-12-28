import { addDays, diffDays, longDate } from '../../lib/dates';
import { money, plural } from '../../lib/format';
import { TENANCY } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rent-arrears',
  category: 'renting',
  title: 'Rent arrears calculator',
  summary: 'Work out how many days behind the rent is, the amount owing, the 21 day tribunal threshold and a catch-up plan.',
  keywords: ['rent arrears calculator nz', '21 days rent arrears', 'behind on rent nz', 'rent owed calculator'],
  inputs: {
    rent: { type: 'number', label: 'Weekly rent', default: 600, min: 1, max: 100_000, prefix: '$' },
    paidTo: { type: 'date', label: 'Rent is paid up to and including', default: '2026-12-14' },
    today: { type: 'date', label: 'Work it out as at', default: 'today' },
    extra: { type: 'number', label: 'Extra you can pay each week', default: 50, min: 1, max: 100_000, prefix: '$', help: 'On top of the normal rent.' },
  },
  how: [
    'Days behind are counted from the day after the last day paid for, up to and including the date you choose. Each day is one seventh of the weekly rent.',
    'Once rent is at least 21 days behind, the landlord can apply to the Tenancy Tribunal to end the tenancy. A landlord can act earlier with a 14 day notice to remedy.',
    'If you are behind, talk to the landlord early. Work and Income may help with arrears, and MoneyTalks and Community Law give free advice.',
  ],
  sources: ['tenancy'],
  run({ rent, paidTo, today, extra }) {
    const days = Math.max(0, diffDays(paidTo, today));
    const owed = (days * rent) / 7;
    const left = TENANCY.arrearsDays - days;
    return {
      results: [
        { label: 'Rent owing', value: money(owed) },
        { label: 'Days behind', value: plural(days, 'day') },
        { label: '21 day threshold', value: left > 0 ? `${plural(left, 'day')} away` : 'Reached' },
        { label: '21 days behind on', value: longDate(addDays(paidTo, TENANCY.arrearsDays)) },
        { label: 'Time to catch up', value: plural(Math.ceil(owed / extra - 1e-9), 'week') },
      ],
    };
  },
});
