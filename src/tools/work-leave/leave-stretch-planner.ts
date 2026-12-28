import { addDays, diffDays, shortDate, year, ymd } from '../../lib/dates';
import { num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';
import { holidayMap, isWorkday, REGION_OPTIONS } from '../../lib/work-leave';

export default defineTool({
  slug: 'leave-stretch-planner',
  category: 'work-leave',
  title: 'Stretch your annual leave',
  summary: 'Turn a few days of annual leave into a long break: the best dates to book around public holidays and weekends in your region.',
  keywords: ['stretch annual leave nz', 'best days to take leave', 'public holidays long weekends', 'annual leave hack 2027'],
  inputs: {
    year: { type: 'number', label: 'Year', default: 2027, min: 2026, max: 2034, integer: true },
    budget: { type: 'number', label: 'Leave days to use', default: 4, min: 1, max: 20, integer: true, suffix: 'days' },
    region: { type: 'select', label: 'Region', options: REGION_OPTIONS, default: 'national' },
  },
  how: [
    'Every possible start date in the year is tried with your leave days, counting weekends and public holidays for free. The longest breaks that do not overlap are listed. When two are the same length, the earlier one comes first.',
    'It assumes a Monday to Friday week. A break belongs to the year it starts in, so one starting in late December can run into January. Your employer may also have a Christmas closedown.',
  ],
  sources: ['public-holidays'],
  run({ year: y, budget, region }) {
    const holidays = holidayMap(ymd(y - 1, 1, 1), ymd(y + 1, 1, 1), region);
    const breaks: { from: string; to: string; length: number }[] = [];
    for (let d = ymd(y, 1, 1); year(d) === y; d = addDays(d, 1)) {
      // Starting after a day off is never better than starting on that day off.
      if (!isWorkday(addDays(d, -1), holidays)) continue;
      let end = d;
      for (let used = 0; ; end = addDays(end, 1)) {
        if (isWorkday(end, holidays) && ++used > budget) break;
      }
      breaks.push({ from: d, to: addDays(end, -1), length: diffDays(d, end) });
    }
    breaks.sort((a, b) => b.length - a.length || a.from.localeCompare(b.from));
    const best: typeof breaks = [];
    for (const b of breaks) {
      if (best.length < 5 && best.every((o) => b.to < o.from || b.from > o.to)) best.push(b);
    }
    const [top] = best;
    return {
      results: [
        { label: 'Longest break', value: plural(top.length, 'day') },
        { label: 'First day off', value: shortDate(top.from) },
        { label: 'Last day off', value: shortDate(top.to) },
        { label: 'Days off for each leave day', value: num(top.length / budget, 1) },
      ],
      tables: [{
        caption: `Best breaks in ${y} using ${plural(budget, 'leave day')}`,
        head: ['From', 'To', 'Days off'],
        rows: best.map((b) => [shortDate(b.from), shortDate(b.to), String(b.length)]),
      }],
    };
  },
});
