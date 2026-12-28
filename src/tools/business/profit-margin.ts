import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'profit-margin',
  category: 'business',
  title: 'Margin and markup calculator',
  summary: 'Enter a cost with a price, margin or markup and get the other two, plus the GST-inclusive price and profit on each sale.',
  keywords: ['margin calculator nz', 'markup calculator', 'gross margin vs markup', 'profit margin including gst'],
  inputs: {
    cost: { type: 'number', label: 'Cost before GST', default: 40, min: 0.01, max: 100_000_000, prefix: '$' },
    from: { type: 'select', label: 'I know the', options: { price: 'Selling price', margin: 'Margin', markup: 'Markup' }, default: 'price' },
    price: { type: 'number', label: 'Selling price including GST', default: 69, min: 0.01, max: 100_000_000, prefix: '$', showIf: { field: 'from', in: ['price'] } },
    margin: { type: 'number', label: 'Margin', default: 40, min: -100, max: 99.9, suffix: '%', showIf: { field: 'from', in: ['margin'] } },
    markup: { type: 'number', label: 'Markup', default: 50, min: -99, max: 10_000, suffix: '%', showIf: { field: 'from', in: ['markup'] } },
  },
  how: [
    'Margin is profit as a share of the selling price. Markup is profit as a share of cost. A 50% markup is only a 33.3% margin, and mixing them up is a common way to underprice.',
    'Both use prices before GST, because the GST you collect is not yours to keep. If you are not registered for GST, enter costs with GST and read the price before GST as your price.',
  ],
  sources: ['ird-gst'],
  run({ cost, from, price, margin, markup }) {
    const net = { price: price / (1 + RATES.gst), margin: cost / (1 - margin / 100), markup: cost * (1 + markup / 100) }[from];
    const profit = net - cost;
    return {
      results: [
        { label: 'Margin', value: pct((profit / net) * 100, 1) },
        { label: 'Markup', value: pct((profit / cost) * 100, 1) },
        { label: 'Profit on each sale', value: money(profit) },
        { label: 'Price before GST', value: money(net) },
        { label: 'Price including GST', value: money(net * (1 + RATES.gst)) },
      ],
      notes: profit < 0 ? ['This sells at a loss.'] : [],
    };
  },
});
