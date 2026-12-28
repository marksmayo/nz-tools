import { diffDays, shortDate, year, ymd } from '../../lib/dates';
import { FREQUENCY } from '../../lib/finance';
import { money, num } from '../../lib/format';
import { dollars, paysBetween } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'christmas-budget',
  category: 'household-budget',
  title: 'Christmas budget planner',
  summary: 'Plan what Christmas will cost and how much to put aside each payday so it is paid for before 25 December.',
  keywords: ['christmas budget planner nz', 'save for christmas', 'christmas savings calculator', 'how many pays until christmas'],
  inputs: {
    today: { type: 'date', label: 'Start from', default: 'today' },
    frequency: { type: 'select', label: 'You get paid', options: FREQUENCY, default: 'fortnightly' },
    gifts: dollars('Presents', 600),
    food: dollars('Food and drinks', 350),
    travel: dollars('Travel and holiday', 500),
    extras: dollars('Tree, cards, outings and Secret Santa', 100),
    saved: dollars('Already saved', 0),
  },
  how: [
    'We add up the costs, take off what you have saved and divide by the whole pay periods left before 25 December. From Christmas Day on, it plans for next year.',
    'With less than one pay period left, the full amount shows as due now. If some costs come early, such as flights, start with those.',
    'Hampers and Christmas clubs lock your money away. A savings account in your own name does the same job and earns interest.',
  ],
  run({ today, frequency, gifts, food, travel, extras, saved }) {
    const y = year(today);
    const xmas = today < ymd(y, 12, 25) ? ymd(y, 12, 25) : ymd(y + 1, 12, 25);
    const total = gifts + food + travel + extras;
    const pays = paysBetween(today, xmas, frequency);
    const gap = Math.max(0, total - saved);
    return {
      results: [
        { label: 'Put aside each payday', value: money(gap / Math.max(1, pays)) },
        { label: 'Christmas total', value: money(total) },
        { label: 'Still to save', value: money(gap) },
        { label: 'Paydays to go', value: num(pays) },
        { label: 'Days to Christmas', value: num(diffDays(today, xmas)) },
      ],
      notes: [`Counting to ${shortDate(xmas)}.`],
    };
  },
});
