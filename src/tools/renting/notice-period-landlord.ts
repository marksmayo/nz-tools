import { addDays, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { TENANCY } from '../../lib/renting';
import { defineTool } from '../../lib/types';

const SHORT = 'The notice must state this reason, and it must be genuine.';
const REASONS = {
  none: { days: TENANCY.landlordNotice, note: 'No reason is needed, but notice given in retaliation can be set aside by the Tenancy Tribunal.' },
  family: { days: TENANCY.landlordShortNotice, note: `${SHORT} The owner or family member must move in within 90 days of the end date and live there for at least 90 days.` },
  sold: { days: TENANCY.landlordShortNotice, note: `${SHORT} The property must be sold unconditionally with vacant possession required.` },
  staff: { days: TENANCY.landlordShortNotice, note: `${SHORT} The property must be one used for employees or contractors, and the tenancy agreement must say so.` },
};
export default defineTool({
  slug: 'notice-period-landlord',
  category: 'renting',
  title: 'Landlord notice date calculator',
  summary: "Find the earliest end date when a landlord gives 90 or 42 days' notice on a periodic tenancy, and check which period applies.",
  keywords: ['landlord notice period nz', '90 day notice tenancy', '42 day notice tenant', 'how much notice does landlord have to give'],
  inputs: {
    reason: {
      type: 'select', label: 'Reason for ending the tenancy', default: 'none',
      options: { none: 'No reason given', family: 'Owner or family moving in', sold: 'Sold, vacant possession required', staff: 'Needed for an employee or contractor' },
    },
    date: { type: 'date', label: 'Day notice is given', default: 'today' },
    delivery: { type: 'number', label: 'Extra days for delivery', default: 0, min: 0, max: 30, integer: true, suffix: 'days', help: 'The notice period starts once notice is received. Posted and letterbox notices take longer: check the rules with Tenancy Services.' },
  },
  how: [
    'From 30 January 2025 a landlord must give at least 90 days of written notice to end a periodic tenancy without a reason, or at least 42 days for a few specific reasons.',
    'A tenant who gets this notice can still leave sooner by giving 21 days of notice. This does not cover fixed terms, rent arrears, damage or boarding houses. Talk to Tenancy Services or Community Law if you disagree with a notice.',
  ],
  sources: ['tenancy'],
  run({ reason, date, delivery }) {
    const { days, note } = REASONS[reason];
    const received = addDays(date, delivery);
    const last = addDays(received, days);
    return {
      results: [
        { label: 'Earliest end of the tenancy', value: longDate(last) },
        { label: 'Notice needed', value: plural(days, 'day') },
        { label: 'Notice counted from', value: longDate(received) },
        { label: 'Earliest the tenant could choose to leave', value: longDate(addDays(received, TENANCY.tenantNotice)) },
        ...(reason === 'family' ? [{ label: 'Family must move in by', value: longDate(addDays(last, 90)) }] : []),
      ],
      notes: [note],
    };
  },
});
