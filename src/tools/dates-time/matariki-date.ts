import { diffDays, HOLIDAY_YEARS, longDate, MATARIKI, shortDate, year as yearOf } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'matariki-date',
  category: 'dates-time',
  title: 'Matariki date and countdown',
  summary: 'Find the Matariki public holiday for any year to 2035, count down the days, and see every date set in law on one list.',
  keywords: ['matariki 2027 date', 'when is matariki', 'matariki public holiday 2028', 'days until matariki'],
  inputs: {
    year: { type: 'number', label: 'Year', default: 2027, ...HOLIDAY_YEARS, integer: true },
    today: { type: 'date', label: 'Counting from', default: 'today' },
  },
  how: [
    'The holiday is always a Friday. Dates to 2035 are listed in Te Kāhui o Matariki Public Holiday Act 2022, following advice from Māori experts in maramataka, the Māori lunar calendar.',
    'The date moves because it follows the moon. It is the Friday closest to the Tangaroa nights of the moon in the lunar month of Pipiri. Iwi may mark Matariki or Puanga at a different time, so ask locally about events.',
  ],
  sources: ['public-holidays'],
  run({ year, today }) {
    const date = MATARIKI[year];
    const days = diffDays(today, date);
    const all = Object.values(MATARIKI);
    /** Days later in the calendar than the year before. Negative is earlier. */
    const moved = (i: number) => diffDays(`${yearOf(all[i])}${all[i - 1].slice(4)}`, all[i]);
    const next = all.find((d) => d >= today);
    return {
      results: [
        { label: `Matariki ${year}`, value: longDate(date) },
        { label: 'Countdown', value: days > 0 ? `${plural(days, 'day')} to go` : days === 0 ? 'It is today' : `${plural(-days, 'day')} ago` },
        { label: 'Next Matariki holiday', value: next ? longDate(next) : 'Not yet set after 2035' },
      ],
      tables: [{ caption: 'Matariki public holidays', head: ['Year', 'Date', 'Change from the year before'], rows: all.map((d, i) => [String(yearOf(d)), shortDate(d), i === 0 ? 'First Matariki holiday' : `${plural(Math.abs(moved(i)), 'day')} ${moved(i) > 0 ? 'later' : 'earlier'}`]) }],
    };
  },
});
