import { RATES } from '../../data/rates';
import { parseLines } from '../../lib/business';
import { money, num, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'quote-builder',
  category: 'business',
  title: 'Quote builder',
  summary: 'Turn a list of materials and labour into a quote with your markup, a contingency, GST and a total you can send.',
  keywords: ['quote builder nz', 'tradie quote calculator', 'quote template with gst', 'job pricing calculator'],
  inputs: {
    items: { type: 'textarea', label: 'Items at your cost, before GST', default: 'Labour, 16, 65\nTimber, 24, 18.50\nFixings, 1, 85', help: 'One per line: item, quantity, cost each. Example: Timber, 24, 18.50' },
    markup: { type: 'number', label: 'Markup on every item', default: 20, min: 0, max: 1_000, suffix: '%' },
    contingency: { type: 'number', label: 'Contingency', default: 5, min: 0, max: 100, suffix: '%', help: 'Added after the markup, for surprises.' },
    discount: { type: 'number', label: 'Discount', default: 0, min: 0, max: 10_000_000, prefix: '$', help: 'Before GST.' },
    deposit: { type: 'number', label: 'Deposit up front', default: 30, min: 0, max: 100, suffix: '%' },
  },
  how: [
    'Each line is quantity times cost, plus your markup. Contingency is added to that total, the discount comes off, then 15% GST goes on. If you are not registered for GST, use the total before GST and do not add it.',
    'A quote is usually a fixed price once accepted, while an estimate is a best guess, so say which one you are giving. Residential building work of $30,000 or more including GST needs a written contract.',
  ],
  sources: ['ird-gst', 'building'],
  run({ items, markup, contingency, discount, deposit }) {
    const lines = parseLines(items, 2, 'Timber, 24, 18.50').map(({ name, values: [quantity, each] }) =>
      ({ name, quantity, cost: quantity * each, sell: quantity * each * (1 + markup / 100) }));
    const cost = lines.reduce((t, l) => t + l.cost, 0);
    const sell = lines.reduce((t, l) => t + l.sell, 0);
    const extra = (sell * contingency) / 100;
    const net = sell + extra - discount;
    if (net <= 0) throw new ToolError('The quote comes to nothing. Check the item costs and make the discount smaller.');
    const total = net * (1 + RATES.gst);
    return {
      results: [
        { label: 'Quote total including GST', value: money(total) },
        { label: 'Total before GST', value: money(net) },
        { label: 'GST', value: money(total - net) },
        { label: 'Deposit to ask for', value: money((total * deposit) / 100) },
        { label: 'Profit if contingency is not used', value: `${money(net - cost)} (${pct((1 - cost / net) * 100, 1)} margin)` },
      ],
      tables: [{
        caption: 'Quote lines', head: ['Item', 'Quantity', 'Price before GST'],
        rows: [...lines.map((l) => [l.name, num(l.quantity), money(l.sell)]), ['Contingency', '', money(extra)], ['Discount', '', money(-discount)]],
      }],
    };
  },
});
