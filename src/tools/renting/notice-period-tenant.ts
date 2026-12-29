import { addDays, longDate } from '../../lib/dates';
import { money, plural } from '../../lib/format';
import { TENANCY } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'notice-period-tenant',
  category: 'renting',
  title: 'Tenant notice date calculator',
  summary: 'Work out your last day after giving 21 days’ notice on a periodic tenancy, or the latest day to give notice before you move.',
  keywords: ['how much notice to leave rental nz', '21 days notice tenant', 'periodic tenancy notice calculator', 'moving out notice nz'],
  inputs: {
    mode: { type: 'select', label: 'I know', options: { given: 'The day I give notice', leaving: 'The day I want to leave' }, default: 'given' },
    date: { type: 'date', label: 'That date', default: 'today' },
    delivery: { type: 'number', label: 'Extra days for delivery', default: 0, min: 0, max: 30, integer: true, suffix: 'days', help: 'The notice period starts once notice is received. Use 0 if you hand it over. Posted, letterbox and late emails take longer: check the rules with Tenancy Services.' },
    rent: { type: 'number', label: 'Weekly rent', default: 600, min: 0, max: 100_000, prefix: '$' },
  },
  how: [
    'From 30 January 2025 a tenant must give at least 21 days of written notice to end a periodic tenancy, unless the landlord agrees to a shorter time. The day after notice is received is day 1.',
    'This does not cover fixed-term tenancies, boarding houses, family violence withdrawals or flatmates who are not on the tenancy agreement. Tenancy Services can help with those.',
  ],
  sources: ['tenancy'],
  run({ mode, date, delivery, rent }) {
    const wait = TENANCY.tenantNotice + delivery;
    const given = mode === 'given' ? date : addDays(date, -wait);
    const last = addDays(given, wait);
    return {
      results: [
        mode === 'given'
          ? { label: 'Earliest last day of the tenancy', value: longDate(last) }
          : { label: 'Give notice no later than', value: longDate(given) },
        { label: 'Notice counted from', value: longDate(addDays(given, delivery)) },
        { label: 'Days from giving notice', value: plural(wait, 'day') },
        { label: 'Rent until the last day', value: money((rent / 7) * wait) },
      ],
      notes: ['Put notice in writing with the address and the last day, and keep a copy.'],
    };
  },
});
