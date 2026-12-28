import { addMonths, diffDays, shortDate, weekday, WEEKDAYS, year, ymd } from '../../lib/dates';
import { num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'day-of-week',
  category: 'dates-time',
  title: 'What day of the week was it?',
  summary: 'Find the day of the week for any date, past or future, plus the day of the year and which years the date lands on the same day.',
  keywords: ['what day was it', 'day of the week calculator', 'what day was i born', 'day of the year number'],
  inputs: { date: { type: 'date', label: 'Date', default: 'today' } },
  how: [
    'The tool uses the modern Gregorian calendar for every date. Britain and its colonies changed to it in September 1752, so history books may give a different weekday for dates before then.',
    'Day of the year counts 1 January as day 1. A date usually moves forward one weekday each year, or two when a leap day falls in between.',
  ],
  run({ date }) {
    const y = year(date);
    const start = ymd(y, 1, 1);
    const length = diffDays(start, ymd(y, 12, 31)) + 1;
    const nth = diffDays(start, date) + 1;
    const near = Array.from({ length: 11 }, (_, i) => addMonths(date, (i - 5) * 12));
    const same = Array.from({ length: 40 }, (_, i) => addMonths(date, (i + 1) * 12))
      .find((d) => weekday(d) === weekday(date) && d.slice(5) === date.slice(5))!;
    return {
      results: [
        { label: 'Day', value: WEEKDAYS[weekday(date)] },
        { label: 'Day of the year', value: `${num(nth)} of ${length}` },
        { label: 'Days left in the year', value: num(length - nth) },
        { label: 'Year gone', value: pct((nth / length) * 100, 1) },
        { label: 'Leap year', value: length === 366 ? 'Yes' : 'No' },
        { label: 'Next on the same weekday', value: shortDate(same) },
      ],
      tables: [{ caption: 'The same date in nearby years', head: ['Date', 'Day'], rows: near.map((d) => [shortDate(d), WEEKDAYS[weekday(d)]]) }],
    };
  },
});
