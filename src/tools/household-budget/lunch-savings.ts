import { money, num } from '../../lib/format';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'lunch-savings',
  category: 'household-budget',
  title: 'Bought lunch vs packed lunch',
  summary: 'See how much you would save a year by packing lunch on some work days, and what that is worth for each hour spent making it.',
  keywords: ['packed lunch savings', 'cost of buying lunch at work', 'lunch cost calculator nz', 'save money on lunch'],
  inputs: {
    bought: whole('Lunches you buy now', 5, { min: 1, max: 14, suffix: 'a week' }),
    swap: whole('Lunches you would pack instead', 3, { min: 1, max: 14, suffix: 'a week' }),
    price: dollars('Price of a bought lunch', 16, { min: 0.01, max: 500, help: 'An estimate. Include the drink.' }),
    packed: dollars('Cost of a packed lunch', 5, { max: 500, help: 'An estimate. Leftovers cost less.' }),
    weeks: whole('Working weeks a year', 46, { min: 1, max: 52, help: '52 weeks less four of annual leave and about two of public holidays.' }),
    minutes: whole('Time to make one', 10, { min: 1, max: 120, suffix: 'minutes' }),
  },
  how: [
    'Saving = lunches swapped x (bought price - packed cost) x working weeks.',
    'The hourly figure divides the saving by the time you spend making lunches. It is like after-tax pay, since you do not pay tax on money you save.',
  ],
  run({ bought, swap, price, packed, weeks, minutes }) {
    if (swap > bought) throw new ToolError('You cannot swap more lunches than you buy now.');
    const saving = swap * (price - packed) * weeks;
    const hours = (swap * weeks * minutes) / 60;
    return {
      results: [
        { label: 'Saving a year', value: money(saving) },
        { label: 'You spend now a year', value: money(bought * price * weeks) },
        { label: 'You would spend a year', value: money(bought * price * weeks - saving) },
        { label: 'Hours making lunch a year', value: num(hours, 1) },
        { label: 'Saving per hour of making', value: money(saving / hours) },
      ],
    };
  },
});
