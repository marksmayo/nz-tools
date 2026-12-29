import { money, num, pct } from '../../lib/format';
import { cheaper } from '../../lib/household-budget';
import { dollars, percent, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'supermarket-specials',
  category: 'household-budget',
  title: 'Multibuy special checker',
  summary: 'Check whether a multibuy such as 3 for $10 or buy 2 get 1 free beats the single price, and if it still pays when some goes to waste.',
  keywords: ['3 for $10 calculator', 'multibuy special', 'buy one get one free calculator', 'supermarket specials nz'],
  inputs: {
    single: dollars('Price for one', 3.8, { min: 0.01, max: 100_000 }),
    deal: {
      type: 'select', label: 'Type of deal', default: 'multi',
      options: { multi: 'Several for a set price', free: 'Buy some, get some free', off: 'Money off the last one' },
    },
    count: whole('Number you buy in the deal', 3, { min: 2, max: 100, showIf: { field: 'deal', in: ['multi'] } }),
    total: dollars('Price for all of them', 10, { min: 0.01, max: 100_000, showIf: { field: 'deal', in: ['multi'] } }),
    buy: whole('Buy', 2, { min: 1, max: 100, showIf: { field: 'deal', in: ['free'] } }),
    free: whole('Get free', 1, { min: 1, max: 100, showIf: { field: 'deal', in: ['free'] } }),
    off: percent('Discount on the second item', 50, { min: 1, showIf: { field: 'deal', in: ['off'] } }),
    used: percent('How much you will really use', 100, { min: 1 }),
  },
  how: [
    'We divide the cost of the deal by the number of items to get the price each, then compare it with buying singles.',
    'If you will not use everything, the price per item you use goes up. The break-even shows how many you need to use before the deal beats buying singles one at a time.',
    'Check that the single price is the normal one. A multibuy can look good only because the single price went up. Misleading specials can be reported to the Commerce Commission.',
  ],
  run({ single, deal, count, total, buy, free, off, used }) {
    const [items, cost] = {
      multi: [count, total],
      free: [buy + free, buy * single],
      off: [2, single * (2 - off / 100)],
    }[deal];
    const each = cost / items;
    const need = Math.ceil(cost / single - 1e-9);
    const real = each / (used / 100);
    return {
      results: [
        { label: 'Better buy', value: cheaper(real, single, 'The deal', 'Single items') },
        { label: 'Price each in the deal', value: money(each) },
        { label: 'Price per item you use', value: money(real) },
        { label: 'Saving on the shelf price', value: pct((1 - each / single) * 100, 1) },
        { label: 'Cost of the deal', value: money(cost) },
        { label: 'Items to use before it pays off', value: need > items ? 'Never at this price' : num(need) },
      ],
    };
  },
});
