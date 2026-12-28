import { addDays, addMonths, diffDays, month, MONTHS, shortDate, year, ymd } from '../../lib/dates';
import { num, pct, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const ENDS = Object.fromEntries(MONTHS.map((m, i) => [`m${i + 1}`, m])) as Record<string, string>;

export default defineTool({
  slug: 'financial-year',
  category: 'dates-time',
  title: 'Financial year and quarter finder',
  summary: 'Find which New Zealand tax year and quarter a date falls in, the start and end dates, and how many days are left.',
  keywords: ['nz financial year dates', 'tax year nz 2027', 'what quarter is it nz', 'end of financial year nz'],
  inputs: {
    date: { type: 'date', label: 'Date', default: 'today' },
    end: { type: 'select', label: 'Year ends at the end of', options: ENDS, default: 'm3', help: 'Most people and businesses use March. The Government uses June.' },
  },
  how: [
    'The standard New Zealand tax year runs from 1 April to 31 March and is named after the year it ends in, so the 2027 tax year ends on 31 March 2027. Quarters are three months each from the start of the year.',
    'If your business has a different balance date, choose its month. GST periods and provisional tax dates follow their own calendars, so check those with Inland Revenue.',
  ],
  sources: ['ird-business'],
  run({ date, end }) {
    const m = Number(end.slice(1));
    const y = month(date) > m ? year(date) + 1 : year(date);
    const last = ymd(y, m + 1, 0);
    const start = addDays(ymd(y - 1, m + 1, 0), 1);
    const quarters = [0, 1, 2, 3].map((q) => ({ from: addMonths(start, q * 3), to: addDays(addMonths(start, q * 3 + 3), -1) }));
    const q = quarters.findIndex((x) => date <= x.to);
    const total = diffDays(start, last) + 1;
    const gone = diffDays(start, date) + 1;
    return {
      results: [
        { label: 'Financial year', value: `${y} (${shortDate(start)} to ${shortDate(last)})` },
        { label: 'Quarter', value: `Q${q + 1}` },
        { label: 'Days left in the year', value: plural(diffDays(date, last), 'day') },
        { label: 'Days left in the quarter', value: plural(diffDays(date, quarters[q].to), 'day') },
        { label: 'Year gone', value: pct((gone / total) * 100, 1) },
        { label: 'Days in this year', value: num(total) },
      ],
      tables: [{ caption: 'Quarters', head: ['Quarter', 'Starts', 'Ends'], rows: quarters.map((x, i) => [`Q${i + 1}`, shortDate(x.from), shortDate(x.to)]) }],
    };
  },
});
