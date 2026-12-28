import { money, pct } from '../../lib/format';
import { dollars, percent, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'renovation-value-add',
  category: 'property',
  title: 'Renovation return calculator',
  summary: 'Check whether a renovation would add more to your home’s value than it costs, including overruns and interest.',
  keywords: ['renovation return calculator', 'does renovating add value nz', 'kitchen renovation value', 'reno profit calculator'],
  inputs: {
    before: dollars('Value now', 720_000, { min: 1 }),
    after: dollars('Value once finished', 800_000, { help: 'Ask an agent or valuer, or compare similar renovated homes that have sold nearby.' }),
    quote: dollars('Quoted cost', 55_000, { min: 1 }),
    overrun: percent('Allowance for overruns', 15, { help: 'Older homes often hide surprises. 10% to 20% is a common allowance.' }),
    other: dollars('Design, consents and other fees', 4_000),
    rate: yearlyRate('Interest rate on the money', 5.5),
    months: { type: 'number', label: 'Until you sell or revalue', default: 9, min: 0, max: 120, integer: true, suffix: 'months' },
  },
  how: [
    'The full cost is the quote with your overrun allowance, plus fees, plus simple interest on that money until you sell or revalue. The gain is the rise in value less the full cost.',
    'Each dollar spent returning less than $1 is not always a mistake. If you will live there for years, comfort and lower power bills count as well.',
    'Selling a renovated property can have tax to pay, for example if you bought it to do up and resell.',
  ],
  run({ before, after, quote, overrun, other, rate, months }) {
    const work = quote * (1 + overrun / 100) + other;
    const interest = (work * rate * months) / 1200;
    const cost = work + interest;
    const added = after - before;
    const gain = added - cost;
    return {
      results: [
        { label: gain >= 0 ? 'Ahead by' : 'Behind by', value: money(Math.abs(gain), 0) },
        { label: 'Value added', value: money(added, 0) },
        { label: 'Full cost', value: money(cost, 0) },
        { label: 'Value added per $1 spent', value: money(added / cost) },
        { label: 'Return on the cost', value: pct((gain / cost) * 100, 1) },
        { label: 'Finished value needed to break even', value: money(before + cost, 0) },
      ],
    };
  },
});
