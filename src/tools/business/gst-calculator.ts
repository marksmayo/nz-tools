import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'gst-calculator',
  category: 'business',
  title: 'GST calculator',
  summary: 'Add 15% GST to a price, take it out of a GST-inclusive total, or work back from the GST amount alone.',
  keywords: ['gst calculator nz', 'add gst 15%', 'remove gst from price', 'gst inclusive calculator'],
  inputs: {
    amount: { type: 'number', label: 'Amount', default: 230, min: 0, max: 1_000_000_000, prefix: '$' },
    mode: { type: 'select', label: 'That amount is', options: { inclusive: 'Including GST', exclusive: 'Before GST', gst: 'The GST part only' }, default: 'inclusive' },
  },
  how: [
    'GST is 15% of the price before GST. In a total that already includes GST, the GST part is 3/23 of the total, not 15% of it.',
    'Some supplies carry no GST, such as residential rent and most financial services, and exports are usually zero-rated.',
  ],
  sources: ['ird-gst'],
  run({ amount, mode }) {
    const net = { inclusive: amount / (1 + RATES.gst), exclusive: amount, gst: amount / RATES.gst }[mode];
    return {
      results: [
        { label: 'GST', value: money(net * RATES.gst) },
        { label: 'Price before GST', value: money(net) },
        { label: 'Price including GST', value: money(net * (1 + RATES.gst)) },
      ],
    };
  },
});
