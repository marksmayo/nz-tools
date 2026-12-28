import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { commission } from '../../lib/property';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'house-selling-costs',
  category: 'property',
  title: 'Cost of selling a house',
  summary: 'Work out what you will walk away with after agent commission, marketing, legal fees and repaying the mortgage.',
  keywords: ['cost of selling a house nz', 'house selling costs', 'how much will i get for my house after fees', 'sell house fees'],
  inputs: {
    price: dollars('Expected sale price', 800_000, { min: 1 }),
    mortgage: dollars('Mortgage to repay', 350_000),
    how: { type: 'select', label: 'Selling', options: { agent: 'Through an agent', private: 'Privately' }, default: 'agent' },
    base: dollars('Agent’s fixed fee, before GST', 500, { showIf: { field: 'how', in: ['agent'] }, help: 'Commission terms here are typical examples. Copy yours from the agency agreement.' }),
    tier: dollars('First rate applies up to', 400_000, { showIf: { field: 'how', in: ['agent'] } }),
    first: percent('First rate, before GST', 3.95, { max: 10, showIf: { field: 'how', in: ['agent'] } }),
    rest: percent('Rate on the rest, before GST', 2, { max: 10, showIf: { field: 'how', in: ['agent'] } }),
    marketing: dollars('Marketing and photos', 3_500, { help: 'This and the costs below are estimates to replace.' }),
    legal: dollars('Lawyer or conveyancer', 1_500),
    prepare: dollars('Repairs, staging and cleaning', 3_000),
    breakFee: dollars('Mortgage break fee', 0),
    moving: dollars('Moving', 1_500),
  },
  how: [
    'Agent commission is usually a fixed fee plus a higher rate on the first part of the price and a lower rate above it, with 15% GST on top. Commission is negotiable.',
    'What you walk away with is the sale price less every cost and your mortgage. Tax is not included: check the bright-line tools if you have owned the property for under two years.',
  ],
  run({ price, mortgage, how, base, tier, first, rest, marketing, legal, prepare, breakFee, moving }) {
    const fee = how === 'agent' ? commission(price, { base, tier, first, rest }).total : 0;
    const items: [string, number][] = [
      ['Agent commission with GST', fee], ['Marketing', marketing], ['Legal', legal], ['Repairs and staging', prepare],
      ['Break fee', breakFee], ['Moving', moving],
    ];
    const total = items.reduce((t, [, v]) => t + v, 0);
    return {
      results: [
        { label: 'Cash left after selling', value: money(price - total - mortgage, 0) },
        { label: 'Total selling costs', value: money(total, 0) },
        { label: 'Agent commission', value: money(fee, 0) },
        { label: 'Costs as a share of the price', value: pct((total / price) * 100) },
      ],
      tables: [{ caption: 'Selling costs', head: ['Item', 'Cost'], rows: items.map(([name, v]) => [name, money(v, 0)]) }],
    };
  },
});
