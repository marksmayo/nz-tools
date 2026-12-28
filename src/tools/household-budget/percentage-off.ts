import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'percentage-off',
  category: 'household-budget',
  title: 'Sale discount calculator',
  summary: 'Work out the sale price after a percentage off, a second discount on top and a voucher, and the true total discount.',
  keywords: ['percentage off calculator', 'discount calculator', 'sale price calculator', '20% off then 10% off'],
  inputs: {
    price: dollars('Full price', 120, { min: 0.01 }),
    first: percent('Discount', 30),
    second: percent('Extra discount on top', 0, { help: 'Taken off the already reduced price, such as an extra 10% at the till.' }),
    voucher: dollars('Voucher or money off', 0, { help: 'Taken off last.' }),
  },
  how: [
    'Each discount comes off the price that is left, so 30% then 10% is 37% off, not 40%. The voucher comes off at the end.',
    'New Zealand prices already include GST, so there is nothing to add at the till.',
  ],
  run({ price, first, second, voucher }) {
    const sale = price * (1 - first / 100);
    const after = sale * (1 - second / 100);
    const final = Math.max(0, after - voucher);
    return {
      results: [
        { label: 'You pay', value: money(final) },
        { label: 'You save', value: money(price - final) },
        { label: 'Total discount', value: pct(((price - final) / price) * 100, 1) },
        { label: 'After the first discount', value: money(sale) },
        { label: 'After both discounts', value: money(after) },
      ],
    };
  },
});
