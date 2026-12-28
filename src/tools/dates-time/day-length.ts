import { addDays, MONTHS, shortDate, ymd } from '../../lib/dates';
import { dateRange } from '../../lib/dates-time';
import { town, TOWN_OPTIONS } from '../../data/towns';
import { hm } from '../../lib/format';
import { sunTimes } from '../../lib/sun';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'day-length',
  category: 'dates-time',
  title: 'Day length through the year',
  summary: 'Chart how the hours of daylight change through the year in your town, compare another town, and find the longest and shortest days.',
  keywords: ['shortest day nz', 'longest day nz 2027', 'hours of daylight nz', 'winter solstice nz'],
  inputs: {
    place: { type: 'select', label: 'Town', options: TOWN_OPTIONS, default: 'auckland' },
    other: { type: 'select', label: 'Compare with', options: TOWN_OPTIONS, default: 'invercargill' },
    year: { type: 'number', label: 'Year', default: 2027, min: 1950, max: 2100, integer: true },
  },
  how: [
    'Day length is the time from sunrise to sunset on a clear horizon. Around each solstice it hardly changes from day to day, so the exact date can be out by a day or two from the astronomical solstice.',
    'The further south you go, the bigger the swing between summer and winter. The chart shows every tenth day.',
  ],
  sources: ['linz'],
  run({ place, other, year }) {
    const a = town(place);
    const b = town(other);
    const length = (d: string, p = a) => sunTimes(d, p).dayLength;
    const days = dateRange(ymd(year, 1, 1), ymd(year, 12, 31));
    const top = days.reduce((x, d) => (length(d) > length(x) ? d : x));
    const low = days.reduce((x, d) => (length(d) < length(x) ? d : x));
    const points = days.filter((_, i) => i % 10 === 0);
    return {
      results: [
        { label: 'Longest day', value: `${hm(length(top))}, about ${shortDate(top)}` },
        { label: 'Shortest day', value: `${hm(length(low))}, about ${shortDate(low)}` },
        { label: 'Difference', value: hm(length(top) - length(low)) },
        { label: 'Other town, longest', value: hm(length(top, b)) },
        { label: 'Other town, shortest', value: hm(length(low, b)) },
      ],
      charts: [{
        type: 'line', title: 'Hours of daylight', labels: points.map((d) => shortDate(d).replace(/ \d{4}$/, '')), xLabel: 'Date', unit: 'hours',
        series: [a, ...(place === other ? [] : [b])].map((p) => ({ name: p.name, values: points.map((d) => length(d, p) / 60) })),
      }],
      tables: [{
        caption: `Middle of each month in ${a.name}`, head: ['Month', 'Daylight', 'Change over the next week'],
        rows: MONTHS.map((m, i) => {
          const d = ymd(year, i + 1, 15);
          const diff = length(addDays(d, 7)) - length(d);
          return [m, hm(length(d)), `${hm(Math.abs(diff))} ${diff < 0 ? 'shorter' : 'longer'}`];
        }),
      }],
    };
  },
});
