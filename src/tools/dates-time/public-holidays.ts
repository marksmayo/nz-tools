import { diffDays, HOLIDAY_YEARS, longDate, WEEKDAYS, weekday } from '../../lib/dates';
import { holidays, REGION_OPTIONS } from '../../lib/dates-time';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'public-holidays',
  category: 'dates-time',
  title: 'NZ public holidays by year',
  summary: 'List every New Zealand public holiday for a year, with your regional anniversary day and the dates moved to a Monday or Tuesday.',
  keywords: ['nz public holidays 2027', 'public holidays 2028 nz', 'mondayised holidays', 'stat days nz'],
  inputs: {
    year: { type: 'number', label: 'Year', default: 2027, ...HOLIDAY_YEARS, integer: true },
    region: { type: 'select', label: 'Region', options: REGION_OPTIONS, default: 'auckland' },
  },
  how: [
    'When Christmas Day, Boxing Day, New Year\'s Day, 2 January, Waitangi Day or ANZAC Day falls on a weekend, people who do not normally work that day get the holiday on the following Monday or Tuesday. People who do normally work the weekend day keep the actual date.',
    'Years are limited to 2022 to 2035 because Matariki dates are set in law up to 2035. Regional days follow the usual national list, but some towns and workplaces keep a different day.',
  ],
  sources: ['public-holidays'],
  run({ year, region }) {
    const list = holidays(year, region);
    const moved = list.filter((h) => h.actual !== h.observed);
    const counts = WEEKDAYS.map((_, d) => list.filter((h) => weekday(h.observed) === d).length);
    const gaps = list.slice(1).map((h, i) => diffDays(list[i].observed, h.observed));
    return {
      results: [
        { label: 'Public holidays', value: num(list.length) },
        { label: 'Moved from a weekend', value: num(moved.length) },
        { label: 'Falling on a Monday', value: num(counts[1]) },
        { label: 'First after New Year', value: longDate(list[2].observed) },
        { label: 'Longest gap between holidays', value: `${num(Math.max(...gaps))} days` },
      ],
      tables: [{
        caption: `Public holidays in ${year}`, head: ['Holiday', 'Day off', 'Actual date'],
        rows: list.map((h) => [h.name, longDate(h.observed), h.actual === h.observed ? 'Same day' : longDate(h.actual)]),
      }],
    };
  },
});
