import { shortDate } from '../../lib/dates';
import { FREQUENCY, futureValue, PER_YEAR } from '../../lib/finance';
import { money, num } from '../../lib/format';
import { dollars, paysBetween, percent } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'savings-goal',
  category: 'saving-investing',
  title: 'Savings goal calculator',
  summary: 'Find out how much to put aside each payday to reach a savings goal by a certain date, allowing for interest.',
  keywords: ['savings goal calculator', 'how much to save each week', 'save for a holiday', 'savings plan nz'],
  inputs: {
    goal: dollars('Savings goal', 10_000, { min: 1 }),
    saved: dollars('Already saved', 1000),
    from: { type: 'date', label: 'Start saving from', default: 'today' },
    by: { type: 'date', label: 'Reach it by', default: '2028-12-01' },
    frequency: { type: 'select', label: 'You save', options: FREQUENCY, default: 'fortnightly' },
    rate: percent('Interest rate after tax', 2, { max: 20, suffix: '% a year' }),
  },
  how: [
    'We count the whole paydays between the two dates, then find the equal amount that grows to your goal with interest.',
    'The first deposit is one pay period after the start date. Interest is added each time you deposit.',
  ],
  run({ goal, saved, from, by, frequency, rate }) {
    const n = by < from ? 0 : paysBetween(from, by, frequency);
    if (n === 0) throw new ToolError('Choose a goal date at least one pay period after the start date.');
    const r = rate / 100 / PER_YEAR[frequency];
    const pay = Math.max(0, (goal - futureValue(saved, 0, r, n)) / futureValue(0, 1, r, n));
    return {
      results: [
        { label: 'Save each payday', value: money(pay) },
        { label: 'Paydays to go', value: num(n) },
        { label: 'Total you add', value: money(pay * n) },
        { label: 'Interest helps with', value: money(futureValue(saved, pay, r, n) - saved - pay * n) },
      ],
      notes: [pay === 0
        ? `What you have now should already reach the goal by ${shortDate(by)}.`
        : `Deposits are ${FREQUENCY[frequency].toLowerCase()} until ${shortDate(by)}.`],
    };
  },
});
