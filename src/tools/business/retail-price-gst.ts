import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const ROUND = {
  none: (p: number) => p,
  ninetyNine: (p: number) => Math.ceil(p - 0.99 - 1e-9) + 0.99,
  dollar: (p: number) => Math.ceil(p - 1e-9),
};

export default defineTool({
  slug: 'retail-price-gst',
  category: 'business',
  title: 'Retail price from cost',
  summary: 'Go from wholesale cost to a shelf price: share out freight, allow for stock loss, add your margin and GST, then round it.',
  keywords: ['retail price calculator nz', 'wholesale to retail price', 'landed cost', 'shelf price with gst'],
  inputs: {
    wholesale: { type: 'number', label: 'Wholesale price of one item, before GST', default: 18, min: 0.01, max: 10_000_000, prefix: '$' },
    units: { type: 'number', label: 'Items in the order', default: 50, min: 1, max: 1_000_000, integer: true },
    freight: { type: 'number', label: 'Freight and other order costs, before GST', default: 100, min: 0, max: 10_000_000, prefix: '$' },
    loss: { type: 'number', label: 'Stock damaged, stolen or unsold', default: 5, min: 0, max: 90, suffix: '%', help: 'An example. Use your own stocktake.' },
    margin: { type: 'number', label: 'Margin you want', default: 45, min: 0, max: 95, suffix: '%', help: 'Profit as a share of the price before GST.' },
    round: { type: 'select', label: 'Round up to', options: { none: 'No rounding', ninetyNine: 'The next .99', dollar: 'The next whole dollar' }, default: 'ninetyNine' },
  },
  how: [
    'The order cost with freight is shared over the items you will actually sell, giving a landed cost. That is divided by one minus your margin, then 15% GST is added and the price rounded up.',
    'The margin shown at the end is after rounding. Rent, wages and card fees still have to come out of it.',
  ],
  sources: ['ird-gst'],
  run({ wholesale, units, freight, loss, margin, round }) {
    const landed = (wholesale + freight / units) / (1 - loss / 100);
    const exact = (landed / (1 - margin / 100)) * (1 + RATES.gst);
    const shelf = ROUND[round](exact);
    const net = shelf / (1 + RATES.gst);
    return {
      results: [
        { label: 'Shelf price including GST', value: money(shelf) },
        { label: 'Landed cost of each item sold', value: money(landed) },
        { label: 'Price before rounding', value: money(exact) },
        { label: 'Gross profit on each sale', value: money(net - landed) },
        { label: 'Margin after rounding', value: pct((1 - landed / net) * 100, 1) },
      ],
    };
  },
});
