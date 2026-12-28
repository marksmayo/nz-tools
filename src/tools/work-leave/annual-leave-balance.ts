import { addMonths, age, diffDays, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'annual-leave-balance',
  category: 'work-leave',
  title: 'Annual leave balance calculator',
  summary: 'See how much annual leave you are entitled to on any date, how much is building up, and when your next four weeks arrive.',
  keywords: ['annual leave calculator nz', 'leave accrual', 'how much annual leave do I have', 'leave balance'],
  inputs: {
    start: { type: 'date', label: 'Date you started the job', default: '2024-03-04' },
    asAt: { type: 'date', label: 'Balance on', default: 'today' },
    weeks: { type: 'number', label: 'Annual leave a year', default: 4, min: 4, max: 10, suffix: 'weeks', help: 'Four weeks is the legal minimum. Some agreements give more.' },
    days: { type: 'number', label: 'Days you work in a week', default: 5, min: 0.5, max: 7, suffix: 'days' },
    taken: { type: 'number', label: 'Leave already taken since you started', default: 20, min: 0, max: 5_000, suffix: 'days', help: 'Include any leave you were paid out for.' },
  },
  how: [
    'You become entitled to at least four weeks of annual leave after each 12 months of continuous employment. Before each anniversary, leave shows as building up; your employer can agree to let you take it in advance.',
    'The part-year figure is a straight share of the year by calendar days. Payslips that accrue by pay period or hours can differ slightly.',
    'More than a week of unpaid leave can push your anniversary date back. That is not included here.',
  ],
  sources: ['employment-leave'],
  run({ start, asAt, weeks, days, taken }) {
    if (asAt < start) throw new ToolError('Choose a balance date on or after the day you started.');
    const { years } = age(start, asAt);
    const last = addMonths(start, years * 12);
    const next = addMonths(start, (years + 1) * 12);
    const yearly = weeks * days;
    const left = years * yearly - taken;
    const building = (yearly * diffDays(last, asAt)) / diffDays(last, next);
    return {
      results: [
        { label: 'Entitled leave left', value: plural(left, 'day') },
        { label: 'Building up this year', value: plural(building, 'day') },
        { label: 'Both together', value: plural(left + building, 'day') },
        { label: 'Next entitlement', value: `${plural(yearly, 'day')} on ${longDate(next)}` },
      ],
      notes: left < 0 ? ['A minus figure means you have taken leave in advance. Your employer needs to have agreed to that.'] : [],
    };
  },
});
