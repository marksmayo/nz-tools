import { addDays, diffDays, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'trial-period-end',
  category: 'work-leave',
  title: '90-day trial end date',
  summary: 'Find the last day of a 90-day trial period, the last day notice can be given, and how far through the trial you are.',
  keywords: ['90 day trial nz', 'trial period end date', '90 day trial calculator', 'notice during trial period'],
  inputs: {
    start: { type: 'date', label: 'First day of work', default: '2026-11-02' },
    length: { type: 'number', label: 'Trial length', default: 90, min: 1, max: 90, integer: true, suffix: 'days', help: 'Calendar days, as written in the agreement. 90 is the legal limit.' },
    notice: { type: 'number', label: 'Notice during the trial', default: 7, min: 0, max: 60, integer: true, suffix: 'days' },
    asAt: { type: 'date', label: 'Check progress on', default: 'today' },
  },
  how: [
    'Trial days are calendar days, weekends and holidays included, and your first day of work is day 1. So a 90-day trial ends on day 90, 89 days after you start.',
    'To use the trial, the employer must give notice before it ends. The notice itself can run out after the trial has finished.',
    'A trial only counts if it is in a written agreement signed before you start work, and you have not worked for that employer before. Who can use trials has changed over the years, so check with Employment New Zealand or a lawyer before acting on a date.',
  ],
  sources: ['employment-rights'],
  run({ start, length, notice, asAt }) {
    const last = addDays(start, length - 1);
    const dayNumber = diffDays(start, asAt) + 1;
    return {
      results: [
        { label: 'Last day of the trial', value: longDate(last) },
        { label: 'Progress', value: dayNumber < 1 ? 'Not started yet' : dayNumber > length ? 'Trial finished' : `Day ${dayNumber} of ${length}` },
        { label: 'Last day to give notice', value: longDate(last) },
        { label: 'Latest finish if notice is given that day', value: longDate(addDays(last, notice)) },
        { label: 'Days left to run', value: plural(Math.min(length, Math.max(0, length - dayNumber)), 'day') },
      ],
      notes: ['Leaving notice to the last day is risky for an employer, because it must be received in time.'],
    };
  },
});
