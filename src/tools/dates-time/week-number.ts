import { addDays, diffDays, longDate, shortDate, weekday, year, ymd } from '../../lib/dates';
import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const monday = (iso: string) => addDays(iso, -((weekday(iso) + 6) % 7));
/** ISO 8601: week 1 holds 4 January. */
const firstMonday = (y: number) => monday(ymd(y, 1, 4));

export default defineTool({
  slug: 'week-number',
  category: 'dates-time',
  title: 'Week number calculator',
  summary: 'Find the ISO week number for a date with its Monday to Sunday range, or turn a week number back into dates.',
  keywords: ['week number calculator', 'what week is it', 'iso week number', 'week 26 dates'],
  inputs: {
    mode: { type: 'select', label: 'Find', options: { date: 'The week for a date', week: 'The dates for a week' }, default: 'date' },
    date: { type: 'date', label: 'Date', default: 'today', showIf: { field: 'mode', in: ['date'] } },
    year: { type: 'number', label: 'Week year', default: 2027, min: 1900, max: 2199, integer: true, showIf: { field: 'mode', in: ['week'] } },
    week: { type: 'number', label: 'Week number', default: 26, min: 1, max: 53, integer: true, showIf: { field: 'mode', in: ['week'] } },
  },
  how: [
    'This uses ISO 8601 weeks, the international standard. Weeks run Monday to Sunday, and week 1 is the week with 4 January in it. Years have 52 or 53 weeks.',
    'Early January can belong to the last week of the year before, and late December to week 1 of the next. Some payroll systems and diaries number weeks from 1 January or from 1 April, so check which one you need.',
  ],
  run({ mode, date, year: weekYear, week }) {
    let start: string;
    let y: number;
    if (mode === 'date') {
      start = monday(date);
      y = year(addDays(start, 3));
    } else {
      start = addDays(firstMonday(weekYear), (week - 1) * 7);
      y = weekYear;
    }
    const weeks = diffDays(firstMonday(y), firstMonday(y + 1)) / 7;
    const n = diffDays(firstMonday(y), start) / 7 + 1;
    if (n > weeks) throw new ToolError(`${y} has only 52 weeks. Choose a week from 1 to 52.`);
    return {
      results: [
        { label: 'Week', value: `Week ${n} of ${y}` },
        { label: 'Starts', value: longDate(start) },
        { label: 'Ends', value: longDate(addDays(start, 6)) },
        { label: 'Weeks in that year', value: num(weeks) },
        { label: 'ISO format', value: `${y}-W${String(n).padStart(2, '0')}` },
      ],
      tables: [{ caption: 'Next weeks', head: ['Week starting', 'Week ending'], rows: Array.from({ length: 6 }, (_, i) => addDays(start, (i + 1) * 7)).map((d) => [shortDate(d), shortDate(addDays(d, 6))]) }],
    };
  },
});
