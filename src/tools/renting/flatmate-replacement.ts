import { diffDays } from '../../lib/dates';
import { money, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'flatmate-replacement',
  category: 'renting',
  title: 'Flatmate moving out: rent and bond',
  summary: 'Settle up when a flatmate leaves part way through a rent period: rent refund, bond handover and the cost of an empty room.',
  keywords: ['flatmate moving out rent', 'flatmate bond transfer nz', 'replace flatmate bond', 'pro rata rent flatmate'],
  inputs: {
    rent: { type: 'number', label: 'Their share of the rent', default: 210, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    bond: { type: 'number', label: 'Their share of the bond', default: 840, min: 0, max: 100_000, prefix: '$' },
    paidTo: { type: 'date', label: 'Their rent is paid up to', default: '2027-01-31' },
    leave: { type: 'date', label: 'Last day they pay for', default: '2027-01-24' },
    arrive: { type: 'date', label: 'New flatmate starts paying from', default: '2027-02-01' },
    owing: { type: 'number', label: 'Bills or damage they owe', default: 60, min: 0, max: 100_000, prefix: '$' },
  },
  how: [
    'Rent is counted by the day at one seventh of the weekly share. Rent paid past the last day comes back to the person leaving, and unpaid days are added to what they owe.',
    'The new flatmate pays the full bond share, and the person leaving gets it less what they owe. If names on the tenancy change, everyone on the bond needs to sign a change of tenant form with Tenancy Services so the bond record is right.',
    'Head tenants stay responsible for the full rent, and flatmates not on the agreement rely on what they agreed. Put the handover in writing.',
  ],
  sources: ['tenancy'],
  run({ rent, bond, paidTo, leave, arrive, owing }) {
    const gap = diffDays(leave, arrive) - 1;
    if (gap < 0) throw new ToolError('The new flatmate has to start after the last day the old one pays for.');
    const extra = (diffDays(leave, paidTo) * rent) / 7;
    const net = bond + extra - owing;
    return {
      results: [
        { label: net >= 0 ? 'Pay the person leaving' : 'The person leaving still owes', value: money(Math.abs(net)) },
        { label: extra >= 0 ? 'Rent refund' : 'Rent still owed', value: money(Math.abs(extra)) },
        { label: 'New flatmate pays for bond', value: money(bond) },
        { label: 'Days the room is empty', value: plural(gap, 'day') },
        { label: 'Rent the flat has to cover', value: money((gap * rent) / 7) },
      ],
    };
  },
});
