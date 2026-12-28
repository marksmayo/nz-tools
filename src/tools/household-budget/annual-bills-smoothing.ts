import { FREQUENCY, PER_YEAR } from '../../lib/finance';
import { money, num } from '../../lib/format';
import { LINE_HELP, parseLines } from '../../lib/household-budget';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'annual-bills-smoothing',
  category: 'household-budget',
  title: 'Bill smoothing calculator',
  summary: 'List your rates, rego, insurance and other lumpy bills to find one amount to set aside each payday so none is a shock.',
  keywords: ['bill smoothing', 'save for annual bills', 'bills account calculator nz', 'sinking fund calculator'],
  inputs: {
    bills: {
      type: 'textarea', label: 'Your bills', help: LINE_HELP,
      default: 'Council rates, 950, quarterly\nHouse insurance, 2400, yearly\nCar insurance, 900, yearly\nCar rego, 110, yearly\nWarrant of fitness, 80, yearly\nPower, 240, monthly',
    },
    frequency: { type: 'select', label: 'You get paid', options: FREQUENCY, default: 'fortnightly' },
  },
  how: [
    'Each bill is turned into a yearly cost, added up and divided by the paydays in a year (52, 26 or 12).',
    'Set up an automatic payment for that amount into a separate bills account the day you are paid, and pay the bills from there.',
    'In the first year a big bill may fall due before you have saved enough. Start the account with a buffer: the largest single bill is a safe amount.',
    'The example bills are made up. Use your own.',
  ],
  run({ bills, frequency }) {
    const lines = parseLines(bills);
    const year = lines.reduce((t, l) => t + l.amount * l.times, 0);
    if (year === 0) throw new ToolError('Add at least one bill with an amount.');
    const per = PER_YEAR[frequency];
    return {
      results: [
        { label: 'Set aside each payday', value: money(year / per) },
        { label: 'Bills in a year', value: money(year) },
        { label: 'Largest single bill', value: money(Math.max(...lines.map((l) => l.amount))) },
        { label: 'Bills listed', value: num(lines.length) },
      ],
      tables: [{
        caption: 'Your bills', head: ['Bill', 'A year', 'Each payday'],
        rows: lines.map((l) => [l.name, money(l.amount * l.times), money((l.amount * l.times) / per)]),
      }],
    };
  },
});
