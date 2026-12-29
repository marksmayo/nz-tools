import { addDays, addMonths, diffDays, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const UNITS = { days: 'Days', weeks: 'Weeks', months: 'Months', years: 'Years' } as const;

export default defineTool({
  slug: 'date-add',
  category: 'dates-time',
  title: 'Add or subtract days',
  summary: 'Find the date a number of days, weeks, months or years before or after another date, with the day of the week.',
  keywords: ['add days to date', '90 days from today', 'date calculator nz', 'what date is 6 weeks from today'],
  inputs: {
    date: { type: 'date', label: 'Start date', default: 'today' },
    way: { type: 'select', label: 'Direction', options: { after: 'After', before: 'Before' }, default: 'after' },
    amount: { type: 'number', label: 'How many', default: 90, min: 0, max: 10_000, integer: true },
    unit: { type: 'select', label: 'Unit', options: UNITS, default: 'days' },
  },
  how: [
    'The start date is day 0, so 1 day after Monday is Tuesday. Every calendar day counts, weekends and holidays included.',
    'Months and years keep the same day number. If that day does not exist, the last day of the month is used: one month after 31 January is 28 or 29 February. Legal deadlines may count differently, so try the working days calculator for those.',
  ],
  run({ date, way, amount, unit }) {
    const shift = (n: number) => {
      const k = way === 'after' ? n : -n;
      return unit === 'days' ? addDays(date, k) : unit === 'weeks' ? addDays(date, k * 7) : addMonths(date, unit === 'months' ? k : k * 12);
    };
    const end = shift(amount);
    const rows = [1, 2, 3, 4, 5, 6].map((i) => i * Math.max(1, amount)).flatMap((n) => {
      try {
        return [[String(n), longDate(shift(n))]];
      } catch {
        return []; // Past the year 9999. The answer above is still fine.
      }
    });
    return {
      results: [
        { label: 'Date', value: longDate(end) },
        { label: 'Days from the start date', value: plural(Math.abs(diffDays(date, end)), 'day') },
        { label: 'Start date', value: longDate(date) },
      ],
      tables: [{ caption: 'Keep going', head: [UNITS[unit], 'Date'], rows }],
    };
  },
});
