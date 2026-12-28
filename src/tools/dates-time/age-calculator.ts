import { age, diffDays, longDate, year } from '../../lib/dates';
import { nextYearly } from '../../lib/dates-time';
import { num, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'age-calculator',
  category: 'dates-time',
  title: 'Age calculator',
  summary: 'Find an exact age in years, months and days on any date, how many days old that is, and how long until the next birthday.',
  keywords: ['age calculator', 'how old am i', 'age on a date', 'days until my birthday'],
  inputs: {
    birth: { type: 'date', label: 'Date of birth', default: '1990-06-15' },
    on: { type: 'date', label: 'Age on', default: 'today' },
  },
  how: [
    'Full years are counted first, then full months, then the days left over. A birthday counts from the start of the day.',
    'For someone born on 29 February, the tool uses 28 February in years that are not leap years. Some laws and forms use 1 March, so check if the exact day matters.',
  ],
  run({ birth, on }) {
    if (birth > on) throw new ToolError('The date of birth must be on or before the date you are checking.');
    const a = age(birth, on);
    const days = diffDays(birth, on);
    const next = nextYearly(birth, on);
    const wait = diffDays(on, next);
    return {
      results: [
        { label: 'Age', value: `${plural(a.years, 'year')}, ${plural(a.months, 'month')}, ${plural(a.days, 'day')}` },
        { label: 'Next birthday', value: longDate(next) },
        { label: 'Days until then', value: wait === 0 ? 'It is today' : plural(wait, 'day') },
        { label: 'Turning', value: num(year(next) - year(birth)) },
        { label: 'Total days', value: plural(days, 'day') },
        { label: 'Total weeks', value: plural(Math.floor(days / 7), 'week') },
        { label: 'Born on', value: longDate(birth) },
      ],
    };
  },
});
