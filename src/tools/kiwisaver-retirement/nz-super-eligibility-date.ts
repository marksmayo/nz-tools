import { addDays, addMonths, age, shortDate, year } from '../../lib/dates';
import { plural } from '../../lib/format';
import { duration } from '../../lib/tax-pay';
import { defineTool, ToolError } from '../../lib/types';

/** Years needed from age 20. Rises by one for every two birth years from 1 July 1959. source: wi-super-residence */
const residenceYears = (dob: string) =>
  Math.min(20, 10 + Math.max(0, Math.ceil((year(addMonths(dob, 6)) - 1959) / 2)));

export default defineTool({
  slug: 'nz-super-eligibility-date',
  category: 'kiwisaver-retirement',
  title: 'NZ Super start date',
  summary: 'Find the date you turn 65, how long until NZ Super can start, and how many years of living here you need.',
  keywords: ['when can i get nz super', 'nz super age', 'nz super residency requirements', '65th birthday nz super'],
  inputs: {
    dob: { type: 'date', label: 'Date of birth', default: '1970-06-15' },
    today: { type: 'date', label: 'Today’s date', default: 'today' },
    since20: { type: 'number', label: 'Years lived in New Zealand since age 20', default: 30, min: 0, max: 100, suffix: 'years' },
    since50: { type: 'number', label: 'Years lived in New Zealand since age 50', default: 5, min: 0, max: 80, suffix: 'years' },
  },
  how: [
    'NZ Super starts at 65. It is not paid automatically, so apply to Work and Income, up to 12 weeks before your birthday.',
    'You need a set number of years living here since you turned 20, including at least 5 since you turned 50. It is 10 years if you were born on or before 30 June 1959, then rises in steps to 20 years for people born on or after 1 July 1977.',
    'Time in the Cook Islands, Niue or Tokelau, and in countries with a social security agreement such as Australia and the United Kingdom, can count. Refugees have different rules. You must also be a citizen, permanent resident or resident, and normally live here when you apply. The age is set by law and could change.',
  ],
  sources: ['wi-super', 'wi-super-residence'],
  run({ dob, today, since20, since50 }) {
    if (dob > today) throw new ToolError('Date of birth must be before today’s date.');
    if (since50 > since20) throw new ToolError('Years since age 50 cannot be more than years since age 20.');
    // Part years are allowed for, so 20 years and 1 day passes as 21.
    const lived = age(dob, today).years + 1;
    for (const [from, years] of [[20, since20], [50, since50]]) {
      if (years > Math.max(0, lived - from)) throw new ToolError(`Years since age ${from} do not fit that date of birth.`);
    }
    const at65 = addMonths(dob, 65 * 12);
    const gap = age(today, at65 > today ? at65 : today);
    const need = residenceYears(dob);
    const short = Math.max(0, need - since20, 5 - since50);
    const wait = [...(gap.years + gap.months > 0 ? [duration(gap.years * 12 + gap.months)] : []), ...(gap.days > 0 ? [plural(gap.days, 'day')] : [])];
    return {
      results: [
        { label: 'You turn 65 on', value: shortDate(at65) },
        { label: 'Time to go', value: wait.length === 0 ? 'You are already 65 or older' : wait.join(' ') },
        { label: 'Years in New Zealand you need since 20', value: plural(need, 'year') },
        { label: 'Years still needed', value: short === 0 ? 'None, you have enough' : plural(short, 'more year') },
        { label: 'Earliest date to apply', value: shortDate(addDays(at65, -84)) },
      ],
    };
  },
});
