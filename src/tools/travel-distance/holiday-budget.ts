import { addMonths, diffDays, shortDate } from '../../lib/dates';
import { money } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const cost = (label: string, value: number, suffix?: string) =>
  ({ type: 'number', label, default: value, min: 0, max: 100_000, prefix: '$', suffix, help: 'An example to replace.' } as const);

export default defineTool({
  slug: 'holiday-budget',
  category: 'travel-distance',
  title: 'Holiday budget planner',
  summary: 'Build a holiday budget from fares, beds, food and activities, and see how much to save each week before you go.',
  keywords: ['holiday budget calculator nz', 'travel budget planner', 'how much to save for a holiday', 'trip cost per day'],
  inputs: {
    people: { type: 'number', label: 'People', default: 4, min: 1, max: 30, integer: true },
    nights: { type: 'number', label: 'Nights away', default: 7, min: 1, max: 365, integer: true },
    fares: cost('Fares for each person', 400),
    transport: cost('Car hire, fuel and transfers in total', 600),
    room: cost('Accommodation for the group', 250, 'a night'),
    food: cost('Food for each person', 50, 'a day'),
    fun: cost('Activities for each person', 30, 'a day'),
    spare: { type: 'number', label: 'Extra for surprises', default: 10, min: 0, max: 100, suffix: '%' },
    saved: { type: 'number', label: 'Already saved', default: 1000, min: 0, max: 1_000_000, prefix: '$' },
    today: { type: 'date', label: 'Saving from', default: 'today' },
    months: { type: 'number', label: 'Months until you go', default: 6, min: 1, max: 60, integer: true },
  },
  how: [
    'Days away are nights plus one, so food and activities cover the day you leave and the day you get home. The extra for surprises is added to everything.',
    'The weekly amount divides what is left to save by the weeks until you leave. Travel insurance, passports and pet care are easy to forget, so add them to one of the totals.',
  ],
  run({ people, nights, fares, transport, room, food, fun, spare, saved, today, months }) {
    const days = nights + 1;
    const parts: [string, number][] = [
      ['Fares', fares * people], ['Transport', transport], ['Accommodation', room * nights],
      ['Food', food * people * days], ['Activities', fun * people * days],
    ];
    const base = parts.reduce((t, p) => t + p[1], 0);
    if (base === 0) throw new ToolError('Enter at least one cost to build a budget.');
    parts.push(['Extra for surprises', (base * spare) / 100]);
    const total = base * (1 + spare / 100);
    const leave = addMonths(today, months);
    const left = Math.max(0, total - saved);
    return {
      results: [
        { label: 'Total budget', value: money(total) },
        { label: 'Per person', value: money(total / people) },
        { label: 'Per person per day', value: money(total / people / days) },
        { label: 'Left to save', value: money(left) },
        { label: 'Save each week', value: money(left / (diffDays(today, leave) / 7)) },
        { label: 'Leaving', value: shortDate(leave) },
      ],
      tables: [{ caption: 'Budget', head: ['Item', 'Cost'], rows: parts.map(([k, v]) => [k, money(v)]) }],
      charts: [{ type: 'bar', title: 'Budget by item', labels: parts.map((p) => p[0]), format: 'money', series: [{ name: 'Cost', values: parts.map((p) => p[1]) }] }],
    };
  },
});
