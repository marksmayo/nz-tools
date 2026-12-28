import { addDays, clock, diffDays, dstEnd, dstStart, longDate } from '../../lib/dates';
import { town, TOWN_OPTIONS } from '../../data/towns';
import { sunTimes } from '../../lib/sun';
import { plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'daylight-saving',
  category: 'dates-time',
  title: 'Daylight saving dates',
  summary: 'Find when daylight saving starts and ends in New Zealand for any year, which way the clocks go, and what it does to your sunrise.',
  keywords: ['daylight saving nz 2027', 'when do clocks change nz', 'daylight savings end 2027', 'clocks go forward nz'],
  inputs: {
    year: { type: 'number', label: 'Year', default: 2027, min: 2008, max: 2100, integer: true },
    place: { type: 'select', label: 'Town', options: TOWN_OPTIONS, default: 'wellington' },
    date: { type: 'date', label: 'Counting from', default: 'today' },
  },
  how: [
    'Daylight saving starts at 2 am on the last Sunday in September, when clocks go forward to 3 am. It ends at 3 am on the first Sunday in April, when clocks go back to 2 am. This rule has applied since 2007, and later years assume it stays the same.',
    'Sunrise times are worked out for the day before and the day of each change and are good to a few minutes. The Chatham Islands change at the same moment, 45 minutes ahead of the mainland.',
  ],
  sources: ['govt'],
  run({ year, place, date }) {
    const end = dstEnd(year);
    const start = dstStart(year);
    const rise = (d: string) => clock(sunTimes(d, town(place)).rise);
    const next = [end, start].find((d) => d >= date);
    return {
      results: [
        { label: 'Clocks go back', value: longDate(end) },
        { label: 'Clocks go forward', value: longDate(start) },
        { label: 'Next change that year', value: next ? `${plural(diffDays(date, next), 'day')} away` : 'Both have passed' },
        { label: 'Summer time that starts this year lasts', value: `${plural(diffDays(start, dstEnd(year + 1)) / 7, 'week')}` },
      ],
      tables: [{
        caption: `Sunrise in ${town(place).name}`, head: ['Change', 'Day before', 'Day of the change'],
        rows: [['Clocks go back', end], ['Clocks go forward', start]].map(([name, d]) => [name, rise(addDays(d, -1)), rise(d)]),
      }],
    };
  },
});
