import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'first-home-buying-costs',
  category: 'property',
  title: 'First-home buying costs calculator',
  summary: 'Add up the costs beyond the deposit: lawyer, LIM report, building inspection, valuation, insurance and moving.',
  keywords: ['cost of buying a house nz', 'first home buyer costs', 'legal fees buying house', 'lim report cost', 'building inspection cost'],
  inputs: {
    price: dollars('House price', 700_000, { min: 1 }),
    deposit: percent('Deposit', 20),
    legal: dollars('Lawyer or conveyancer', 2_000, { help: 'All cost figures here are estimates. Replace them with your quotes.' }),
    lim: dollars('LIM report', 400, { help: 'Each council sets its own fee.' }),
    inspection: dollars('Building report', 700),
    valuation: dollars('Registered valuation', 1_000, { help: 'Often needed when the deposit is under 20%.' }),
    insurance: dollars('First year of house insurance', 2_500),
    moving: dollars('Moving and connections', 1_500),
    setup: dollars('Furniture, tools and first repairs', 3_000),
    missed: { type: 'number', label: 'Houses you check but miss out on', default: 1, min: 0, max: 20, integer: true, help: 'You pay for another LIM and building report each time.' },
  },
  how: [
    'New Zealand has no stamp duty, so the main costs are professional fees, reports, insurance and moving. Reports are paid again for each house you check and do not buy.',
    'Council rates are also split with the seller at settlement. Use the settlement day tool for that amount.',
  ],
  run({ price, deposit, legal, lim, inspection, valuation, insurance, moving, setup, missed }) {
    const reports = (lim + inspection) * missed;
    const items: [string, number][] = [
      ['Lawyer or conveyancer', legal], ['LIM report', lim], ['Building report', inspection], ['Valuation', valuation],
      ['Reports on houses you missed', reports], ['House insurance', insurance], ['Moving', moving], ['Furniture and repairs', setup],
    ];
    const total = items.reduce((t, [, v]) => t + v, 0);
    const cash = (price * deposit) / 100;
    return {
      results: [
        { label: 'Costs on top of the deposit', value: money(total, 0) },
        { label: 'Deposit', value: money(cash, 0) },
        { label: 'Cash needed in total', value: money(cash + total, 0) },
        { label: 'Costs as a share of the price', value: pct((total / price) * 100) },
      ],
      tables: [{ caption: 'Buying costs', head: ['Item', 'Cost'], rows: items.map(([name, v]) => [name, money(v, 0)]) }],
    };
  },
});
