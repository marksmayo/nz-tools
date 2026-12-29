import { addDays, addMonths, age, isWeekend, longDate, weekday } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'school-start-date',
  category: 'family-benefits',
  title: 'When can my child start school?',
  summary: 'Find the first day your child can start school after turning five, and the sixth birthday when they must be enrolled.',
  keywords: ['when can my child start school nz', 'school starting age nz', 'start school at 5', 'cohort entry nz school'],
  inputs: {
    birth: { type: 'date', label: "Child’s birth date", default: '2022-03-12' },
    cohort: { type: 'checkbox', label: 'The school starts children in groups', default: false, help: 'Called cohort entry. Ask the school or check its website.' },
    entry: { type: 'date', label: 'Group start date you want', default: '2027-05-03', help: 'The Ministry of Education sets two dates a term. Use one from the school.', showIf: { field: 'cohort', in: ['true'] } },
  },
  how: [
    'Children can start school from their fifth birthday and must be enrolled by their sixth. If the birthday falls on a weekend we show the next Monday. If it falls in the holidays, the first day of the next term applies.',
    'Schools with cohort entry take new children in groups on set dates after they turn five. A child cannot start before their fifth birthday.',
  ],
  sources: ['school-start', 'school-terms'],
  run({ birth, cohort, entry }) {
    const five = addMonths(birth, 60);
    if (cohort && entry < five) throw new ToolError('That start date is before the fifth birthday. Choose a later group date.');
    if (cohort && entry > addMonths(birth, 72)) throw new ToolError('That start date is after the sixth birthday, when your child must already be enrolled. Choose an earlier group date.');
    const next = isWeekend(five) ? addDays(five, weekday(five) === 6 ? 2 : 1) : five;
    const start = cohort ? entry : next;
    const a = age(birth, start);
    return {
      results: [
        { label: 'First day they can start', value: longDate(start) },
        { label: 'Fifth birthday', value: longDate(five) },
        { label: 'Must be enrolled by', value: longDate(addMonths(birth, 72)) },
        { label: 'Age on the first day', value: `${plural(a.years, 'year')}, ${plural(a.months, 'month')} and ${plural(a.days, 'day')}` },
      ],
      notes: ['Check that the day is in term time and not a public holiday. Many schools offer visits in the weeks before.'],
    };
  },
});
