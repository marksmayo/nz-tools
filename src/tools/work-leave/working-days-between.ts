import { addDays, diffDays, isWeekend, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';
import { holidayMap, REGION_OPTIONS } from '../../lib/work-leave';

export default defineTool({
  slug: 'working-days-between',
  category: 'work-leave',
  title: 'Working days between dates',
  summary: 'Count working days between two dates, leaving out weekends, New Zealand public holidays and your regional anniversary.',
  keywords: ['working days calculator nz', 'business days between dates', 'working days excluding public holidays', 'count work days'],
  inputs: {
    from: { type: 'date', label: 'From', default: '2027-01-01' },
    to: { type: 'date', label: 'To', default: '2027-03-31' },
    region: { type: 'select', label: 'Region', options: REGION_OPTIONS, default: 'auckland' },
    first: { type: 'checkbox', label: 'Count the first day', default: true },
    summer: { type: 'checkbox', label: 'Leave out 25 December to 15 January', default: false, help: 'Some legal deadlines skip this period. Check the rule you are working to.' },
  },
  how: [
    'Every day from the first date to the last is checked. Weekends and public holidays come out, using the Monday date when a holiday moves. The last day is always counted; you choose whether the first is.',
    'Laws define working day in different ways, and some leave out a summer period. Dates from 2022 to 2035 are covered.',
  ],
  sources: ['public-holidays'],
  run({ from, to, region, first, summer }) {
    if (to < from) throw new ToolError('The last date must be on or after the first date.');
    const holidays = holidayMap(from, to, region);
    const found: string[] = [];
    let [work, weekend, closed] = [0, 0, 0];
    const start = first ? from : addDays(from, 1);
    for (let d = start; d <= to; d = addDays(d, 1)) {
      const md = d.slice(5);
      if (isWeekend(d)) weekend++;
      else if (holidays.has(d)) found.push(d);
      else if (summer && (md >= '12-25' || md <= '01-15')) closed++;
      else work++;
    }
    return {
      results: [
        { label: 'Working days', value: plural(work, 'day') },
        { label: 'Calendar days', value: plural(diffDays(start, to) + 1, 'day') },
        { label: 'Weekend days', value: plural(weekend, 'day') },
        { label: 'Public holidays on weekdays', value: plural(found.length, 'day') },
        { label: 'Summer period days left out', value: plural(closed, 'day') },
      ],
      tables: found.length ? [{
        caption: 'Public holidays left out', head: ['Date', 'Holiday'],
        rows: found.map((d) => [longDate(d), holidays.get(d) as string]),
      }] : [],
    };
  },
});
