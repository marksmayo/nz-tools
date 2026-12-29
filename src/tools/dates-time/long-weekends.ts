import { addDays, diffDays, HOLIDAY_YEARS, isWeekend, publicHolidays, shortDate, type Region, WEEKDAYS, weekday } from '../../lib/dates';
import { holidays, REGION_OPTIONS } from '../../lib/dates-time';
import { num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'long-weekends',
  category: 'dates-time',
  title: 'Long weekends list',
  summary: 'See every break of three days or more in a New Zealand year, and where a day or two of leave turns a holiday into a longer one.',
  keywords: ['long weekends nz 2027', 'long weekends 2028 nz', 'how to maximise annual leave nz', 'three day weekends'],
  inputs: {
    year: { type: 'number', label: 'Year', default: 2027, ...HOLIDAY_YEARS, integer: true },
    region: { type: 'select', label: 'Region', options: REGION_OPTIONS, default: 'auckland' },
    leave: { type: 'number', label: 'Leave days to add to one break', default: 1, min: 0, max: 10, integer: true, suffix: 'days' },
  },
  how: [
    'A break is a run of days off in a row, made of weekends and public holidays, for someone who works Monday to Friday. Any run of three days or more is listed.',
    'For leave, the tool adds your leave days one at a time straight after or straight before each break and shows the longest run you can get. Breaks can run across New Year, so a few days of leave can join Christmas to the New Year holidays.',
  ],
  sources: ['public-holidays'],
  run({ year, region, leave }) {
    const list = holidays(year, region);
    // The years either side let a break run from Christmas through to New Year.
    const near = [year - 1, year + 1].flatMap((y) => publicHolidays(y, region === 'none' ? undefined : region as Region));
    const days = new Set([...near, ...list].map((h) => h.observed));
    const off = (d: string) => isWeekend(d) || days.has(d);
    /** Walk from a day off in one direction, using leave on working days, and return the last day off. */
    const walk = (from: string, step: 1 | -1, spend: number) => {
      let d = from;
      for (let left = spend; ; d = addDays(d, step)) {
        const next = addDays(d, step);
        if (off(next)) continue;
        if (left === 0) return d;
        left--;
      }
    };
    const breaks = new Map<string, { start: string; end: string; names: string[] }>();
    for (const h of list) {
      const start = walk(h.observed, -1, 0);
      const known = breaks.get(start);
      if (known) known.names.push(h.name);
      else breaks.set(start, { start, end: walk(h.observed, 1, 0), names: [h.name] });
    }
    const size = (a: string, b: string) => diffDays(a, b) + 1;
    const long = [...breaks.values()].map((b) => {
      const options = Array.from({ length: leave + 1 }, (_, before) => size(walk(b.start, -1, before), walk(b.end, 1, leave - before)));
      return { ...b, length: size(b.start, b.end), stretched: Math.max(...options) };
    }).filter((b) => b.length >= 3);
    const best = long.reduce((a, b) => (b.stretched > a.stretched ? b : a));
    const longest = long.reduce((a, b) => (b.length > a.length ? b : a));
    return {
      results: [
        { label: 'Long weekends', value: num(long.length) },
        { label: 'Longest without leave', value: `${plural(longest.length, 'day')} from ${shortDate(longest.start)}` },
        { label: `Best use of ${plural(leave, 'leave day')}`, value: `${plural(best.stretched, 'day')} off around ${best.names[0]}` },
        { label: 'Midweek holidays', value: num([...breaks.values()].filter((b) => size(b.start, b.end) < 3).length) },
      ],
      tables: [{
        caption: `Breaks of 3 days or more in ${year}`, head: ['Holiday', 'Starts', 'Ends', 'Days off', 'With leave'],
        rows: long.map((b) => [b.names.join(', '), ...[b.start, b.end].map((d) => `${WEEKDAYS[weekday(d)].slice(0, 3)} ${shortDate(d)}`), num(b.length), num(b.stretched)]),
      }],
    };
  },
});
