import { money, plural } from '../../lib/format';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'coffee-cost',
  category: 'household-budget',
  title: 'Daily coffee cost calculator',
  summary: 'Work out what your café coffees cost a year, what making them at home would cost and how soon a coffee machine pays for itself.',
  keywords: ['coffee cost calculator', 'how much do i spend on coffee', 'flat white price nz', 'is a coffee machine worth it'],
  inputs: {
    cups: whole('Bought coffees', 5, { min: 1, max: 100, suffix: 'a week' }),
    price: dollars('Price each', 6, { min: 0.01, max: 100, help: 'An estimate. Use what your café charges.' }),
    beans: dollars('Beans or pods for one cup at home', 0.9, { max: 100, help: 'An estimate: 18 g of beans at $50 a kg is 90 cents.' }),
    milk: dollars('Milk for one cup at home', 0.45, { max: 100, help: 'An estimate for about 180 ml.' }),
    machine: dollars('Coffee machine and gear', 600, { max: 100_000 }),
  },
  how: [
    'Yearly cost = cups a week x 52 x price. The home cost adds beans or pods and milk for the same number of cups.',
    'Payback is the price of the machine divided by what you save each week. Power, servicing and your time are left out.',
  ],
  run({ cups, price, beans, milk, machine }) {
    const bought = cups * 52 * price;
    const home = cups * 52 * (beans + milk);
    const saving = bought - home;
    return {
      results: [
        { label: 'Bought coffee a year', value: money(bought) },
        { label: 'Made at home a year', value: money(home) },
        { label: 'Saving a year at home', value: money(saving) },
        { label: 'Machine pays for itself in', value: saving <= 0 ? 'Never at these prices' : plural(Math.ceil(machine / (saving / 52) - 1e-9), 'week') },
        { label: 'Five-year saving after the machine', value: money(saving * 5 - machine) },
      ],
    };
  },
});
