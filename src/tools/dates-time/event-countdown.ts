import { addDays, age, diffDays, isWeekend, longDate, weekday } from '../../lib/dates';
import { dateRange } from '../../lib/dates-time';
import { num, pct, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'event-countdown',
  category: 'dates-time',
  title: 'Event countdown',
  summary: 'Count the weeks, days and weekends until a wedding, trip or exam, with milestone dates such as 100 days and 1 month to go.',
  keywords: ['countdown calculator', 'days until my wedding', 'countdown to date nz', 'how many weeks until'],
  inputs: {
    name: { type: 'text', label: 'Event', default: 'Our holiday' },
    date: { type: 'date', label: 'Event date', default: '2030-12-01' },
    today: { type: 'date', label: 'Counting from', default: 'today' },
    began: { type: 'date', label: 'Started planning', default: '2026-12-01', help: 'Used to show how far through the wait you are.' },
  },
  how: [
    'Days run from your counting date to the event, so tomorrow is 1 day. Weekends are counted by the Saturdays between now and the day before the event.',
    'Milestones are worked back from the event date. Ones that have passed are marked. If the event has already happened, the tool counts how long ago it was.',
  ],
  run({ name, date, today, began }) {
    const past = date < today;
    const [a, b] = past ? [date, today] : [today, date];
    const days = diffDays(a, b);
    if (days > 40_000) throw new ToolError('Choose an event within about 100 years.');
    const span = diffDays(began, date);
    const between = dateRange(a, addDays(b, -1));
    const gap = age(a, b);
    const main = days === 0 ? `${name} is today` : `${plural(days, 'day')} ${past ? 'ago' : 'to go'}`;
    return {
      results: [
        { label: 'Countdown', value: main },
        { label: 'Weeks and days', value: `${plural(Math.floor(days / 7), 'week')} ${plural(days % 7, 'day')}` },
        { label: 'Months and days', value: `${plural(gap.years * 12 + gap.months, 'month')} ${plural(gap.days, 'day')}` },
        { label: 'Weekends', value: num(between.filter((d) => weekday(d) === 6).length) },
        { label: 'Weekdays', value: num(between.filter((d) => !isWeekend(d)).length) },
        { label: 'Event day', value: longDate(date) },
        { label: 'Wait so far', value: past || span <= 0 || began > today ? 'Not worked out' : pct((diffDays(began, today) / span) * 100, 1) },
      ],
      tables: [{
        caption: `Milestones for ${name}`, head: ['To go', 'Date', 'Status'],
        rows: [365, 200, 100, 50, 30, 14, 7, 1].map((n) => [plural(n, 'day'), longDate(addDays(date, -n)), addDays(date, -n) < today ? 'Passed' : 'Coming up']),
      }],
    };
  },
});
