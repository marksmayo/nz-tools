import { diffDays, HOLIDAY_YEARS, longDate, year } from '../../lib/dates';
import { holidays, REGION_OPTIONS } from '../../lib/dates-time';
import { num, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'next-public-holiday',
  category: 'dates-time',
  title: 'Next public holiday countdown',
  summary: 'Count the days until the next New Zealand public holiday in your region, and see the five holidays that follow it.',
  keywords: ['next public holiday nz', 'when is the next stat day', 'next long weekend nz', 'days until public holiday'],
  inputs: {
    date: { type: 'date', label: 'Counting from', default: 'today' },
    region: { type: 'select', label: 'Region', options: REGION_OPTIONS, default: 'auckland' },
  },
  how: [
    'The tool looks for the first public holiday on or after your date, using the Monday or Tuesday when a holiday moves off a weekend.',
    'Regional anniversary days follow the usual national list. If your workplace keeps a different day, that is the one that counts for you.',
  ],
  sources: ['public-holidays'],
  run({ date, region }) {
    const y = year(date);
    const list = [...holidays(y, region), ...(y < HOLIDAY_YEARS.max ? holidays(y + 1, region) : [])].filter((h) => h.observed >= date);
    if (list.length === 0) throw new ToolError(`There are no more holidays in our list, which ends in ${HOLIDAY_YEARS.max}. Choose an earlier date.`);
    const next = list[0];
    const days = diffDays(date, next.observed);
    return {
      results: [
        { label: 'Next public holiday', value: next.name },
        { label: 'Date', value: longDate(next.observed) },
        { label: 'Time to go', value: days === 0 ? 'It is today' : plural(days, 'day') },
        { label: 'Holidays left this year', value: num(list.filter((h) => year(h.observed) === y).length) },
      ],
      tables: [{ caption: 'Coming up', head: ['Holiday', 'Day off', 'Days away'], rows: list.slice(0, 6).map((h) => [h.name, longDate(h.observed), num(diffDays(date, h.observed))]) }],
    };
  },
});
