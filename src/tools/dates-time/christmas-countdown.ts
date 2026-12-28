import { addDays, addMonths, diffDays, shortDate, weekday, WEEKDAYS, year, ymd } from '../../lib/dates';
import { dateRange } from '../../lib/dates-time';
import { money, num, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'christmas-countdown',
  category: 'dates-time',
  title: 'Christmas countdown',
  summary: 'Count the sleeps, weekends and paydays until Christmas, and how much to put aside each payday to cover your Christmas budget.',
  keywords: ['days until christmas nz', 'sleeps until christmas', 'paydays until christmas', 'christmas savings calculator'],
  inputs: {
    date: { type: 'date', label: 'Counting from', default: 'today' },
    payday: { type: 'date', label: 'Next payday', default: 'today' },
    cycle: { type: 'select', label: 'Paid every', options: { week: 'Week', fortnight: 'Fortnight', month: 'Month' }, default: 'fortnight' },
    budget: { type: 'number', label: 'Christmas budget', default: 1000, min: 0, max: 100_000, prefix: '$' },
  },
  how: [
    'Sleeps are the nights between your date and the next 25 December. On Christmas Day the count is zero, and from Boxing Day it starts again for the following year.',
    'Paydays are counted from your next payday up to and including Christmas Eve. The budget is split evenly across them. A payday that lands on a public holiday is often paid earlier.',
  ],
  run({ date, payday, cycle, budget }) {
    if (payday < date) throw new ToolError('Your next payday must be on or after the date you are counting from.');
    const y = year(date);
    const day = date <= ymd(y, 12, 25) ? ymd(y, 12, 25) : ymd(y + 1, 12, 25);
    const sleeps = diffDays(date, day);
    const step = (i: number) => (cycle === 'month' ? addMonths(payday, i) : addDays(payday, i * (cycle === 'week' ? 7 : 14)));
    const pays = Array.from({ length: 54 }, (_, i) => step(i)).filter((d) => d < day);
    const saturdays = dateRange(date, addDays(day, -1)).filter((d) => weekday(d) === 6).length;
    return {
      results: [
        { label: 'Sleeps until Christmas', value: sleeps === 0 ? 'It is Christmas Day' : num(sleeps) },
        { label: 'Weeks and days', value: `${plural(Math.floor(sleeps / 7), 'week')} ${plural(sleeps % 7, 'day')}` },
        { label: 'Christmas falls on a', value: WEEKDAYS[weekday(day)] },
        { label: 'Saturdays left', value: num(saturdays) },
        { label: 'Paydays left', value: num(pays.length) },
        { label: 'Save each payday', value: pays.length ? money(budget / pays.length) : 'No paydays left' },
      ],
      tables: [{ caption: 'Paydays before Christmas', head: ['Payday', 'Saved so far'], rows: pays.map((d, i) => [shortDate(d), money((budget / pays.length) * (i + 1))]) }],
    };
  },
});
