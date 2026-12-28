import { addDays, addMonths, clock, diffDays, longDate, minutes } from '../../lib/dates';
import { nextYearly } from '../../lib/dates-time';
import { num, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'half-birthday',
  category: 'dates-time',
  title: 'Milestone birthdays',
  summary: 'Find your half-birthday and unusual milestones, such as 10,000 days old, 1,000 weeks old and one billion seconds old.',
  keywords: ['10000 days old', 'half birthday calculator', 'billion seconds old', 'milestone birthday calculator'],
  inputs: {
    birth: { type: 'date', label: 'Date of birth', default: '2000-01-01' },
    time: { type: 'time', label: 'Time of birth', default: '12:00', help: 'Only affects the seconds milestones.' },
    today: { type: 'date', label: 'Counting from', default: 'today' },
  },
  how: [
    'The day you were born is day 0, so you are 10,000 days old exactly 10,000 days later. A half-birthday is six calendar months after your birthday, or the last day of the month when that date does not exist.',
    'One billion seconds is 11,574 days, 1 hour, 46 minutes and 40 seconds, a bit under 32 years. Daylight saving can move the clock time by an hour, which we leave out.',
  ],
  run({ birth, time, today }) {
    if (birth > today) throw new ToolError('The date of birth must be on or before the date you are counting from.');
    const half = nextYearly(birth, today, 6);
    const billion = minutes(time) + 1_000_000_000 / 60;
    const marks: [string, string][] = [
      ['1,000 days old', addDays(birth, 1000)], ['1,000 weeks old', addDays(birth, 7000)], ['10,000 days old', addDays(birth, 10_000)],
      ['1 billion seconds old', addDays(birth, Math.floor(billion / 1440))], ['2,000 weeks old', addDays(birth, 14_000)],
      ['500 months old', addMonths(birth, 500)], ['20,000 days old', addDays(birth, 20_000)], ['2 billion seconds old', addDays(birth, Math.floor((minutes(time) + 2_000_000_000 / 60) / 1440))],
      ['30,000 days old', addDays(birth, 30_000)],
    ];
    const next = marks.find(([, d]) => d >= today);
    return {
      results: [
        { label: 'Next half-birthday', value: longDate(half) },
        { label: 'Days old', value: num(diffDays(birth, today)) },
        { label: '10,000 days old', value: longDate(marks[2][1]) },
        { label: '1 billion seconds old', value: `${clock(Math.floor(billion))}, ${longDate(marks[3][1])}` },
        { label: 'Next milestone', value: next ? `${next[0]}, in ${plural(diffDays(today, next[1]), 'day')}` : 'You have passed them all' },
      ],
      tables: [{ caption: 'Milestones', head: ['Milestone', 'Date', 'Status'], rows: marks.map(([m, d]) => [m, longDate(d), d < today ? 'Passed' : d === today ? 'Today' : `In ${plural(diffDays(today, d), 'day')}`]) }],
    };
  },
});
