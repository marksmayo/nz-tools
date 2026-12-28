import { addDays, age, diffDays, isWeekend, longDate } from '../../lib/dates';
import { dateRange } from '../../lib/dates-time';
import { num, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'days-between',
  category: 'dates-time',
  title: 'Days between dates',
  summary: 'Count the days, weeks, months and weekdays between two dates, with or without counting the last day.',
  keywords: ['days between dates', 'how many days between', 'weeks between two dates', 'date difference calculator'],
  inputs: {
    start: { type: 'date', label: 'First date', default: 'today' },
    end: { type: 'date', label: 'Second date', default: '2027-12-25' },
    both: { type: 'checkbox', label: 'Count both the first and last day', default: false },
  },
  how: [
    'Days are counted from the first date up to the second. Tick the box to count both ends, as you would for days of hire or days of an event.',
    'Dates can go in either order. Months are calendar months, so 15 March to 15 April is one month. Weekdays are Monday to Friday and still include public holidays.',
  ],
  run({ start, end, both }) {
    const [a, last] = start <= end ? [start, end] : [end, start];
    const b = both ? addDays(last, 1) : last;
    const days = diffDays(a, b);
    if (days > 200_000) throw new ToolError('Choose dates less than 500 years apart.');
    const gap = age(a, b);
    const weekdays = dateRange(a, addDays(b, -1)).filter((d) => !isWeekend(d)).length;
    return {
      results: [
        { label: 'Days', value: plural(days, 'day') },
        { label: 'Weeks and days', value: `${plural(Math.floor(days / 7), 'week')} ${plural(days % 7, 'day')}` },
        { label: 'Years, months and days', value: `${plural(gap.years, 'year')} ${plural(gap.months, 'month')} ${plural(gap.days, 'day')}` },
        { label: 'Weekdays', value: num(weekdays) },
        { label: 'Weekend days', value: num(days - weekdays) },
        { label: 'From and to', value: `${longDate(a)} to ${longDate(last)}` },
      ],
    };
  },
});
