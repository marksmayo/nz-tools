import { addMonths, age, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'sick-leave-balance',
  category: 'work-leave',
  title: 'Sick leave balance calculator',
  summary: 'Check how many sick days you have left, when your next 10 days arrive and how much you can carry over, up to 20 days.',
  keywords: ['sick leave nz', 'sick leave entitlement', '10 days sick leave', 'does sick leave carry over'],
  inputs: {
    start: { type: 'date', label: 'Date you started the job', default: '2024-02-05' },
    asAt: { type: 'date', label: 'Balance on', default: 'today' },
    carried: { type: 'number', label: 'Days carried over from last year', default: 4, min: 0, max: 10, suffix: 'days', help: 'Unused days when your last 10 arrived. The most that can carry over is 10.' },
    used: { type: 'number', label: 'Days used since your last 10 arrived', default: 3, min: 0, max: 20, suffix: 'days' },
  },
  how: [
    'You get 10 days of sick leave after six months of continuous employment, then another 10 days every 12 months. Unused days carry over, but the balance is capped at 20.',
    'The entitlement is 10 days a year even if you work part time. Casual workers can also qualify if they meet an hours test over six months.',
    'This follows the Holidays Act 2003. From 6 August 2028 sick leave will build up by the hour instead under the Employment Leave Act 2026.',
  ],
  sources: ['employment-leave', 'mbie-leave-act'],
  run({ start, asAt, carried, used }) {
    if (asAt < start) throw new ToolError('Choose a balance date on or after the day you started.');
    const first = addMonths(start, 6);
    const waiting = asAt < first;
    const topUps = waiting ? 0 : age(first, asAt).years + 1;
    if (topUps < 2 && carried > 0) {
      throw new ToolError('Nothing can carry over until your second lot of sick leave. Set the carried over days to 0.');
    }
    const balance = waiting ? 0 : 10 + carried - used;
    if (balance < 0) throw new ToolError('You have entered more days used than you had. Take off any that were unpaid or annual leave.');
    const next = addMonths(start, 6 + 12 * topUps);
    return {
      results: [
        { label: 'Sick leave available', value: plural(balance, 'day') },
        { label: 'Next 10 days arrive', value: longDate(next) },
        { label: 'Balance after that, if none is used', value: plural(Math.min(balance, 10) + 10, 'day') },
        { label: 'Days that would be lost', value: plural(Math.max(0, balance - 10), 'day') },
      ],
      notes: waiting ? ['Your employer can agree to give you sick leave in advance.'] : [],
    };
  },
});
