import { RATES } from '../../data/rates';
import { parseLines } from '../../lib/business';
import { money, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'hospitality-menu-price',
  category: 'business',
  title: 'Menu price and food cost calculator',
  summary: 'List the ingredients in a dish to get its food cost percentage and the menu price, GST included, that hits your target.',
  keywords: ['food cost calculator nz', 'menu pricing calculator', 'food cost percentage', 'cafe menu price gst'],
  inputs: {
    items: { type: 'textarea', label: 'Ingredients in one serve, before GST', default: 'Beef patty, 2.80\nBun, 0.90\nCheese and salad, 1.30\nFries, 1.00', help: 'One per line: name, cost. Example: Beef patty, 2.80' },
    waste: { type: 'number', label: 'Waste and trim', default: 5, min: 0, max: 80, suffix: '%' },
    target: { type: 'number', label: 'Food cost you aim for', default: 30, min: 1, max: 100, suffix: '%', help: 'Many cafes and restaurants aim for roughly 28% to 35%. Treat that as a guide only.' },
    price: { type: 'number', label: 'Menu price now or planned, including GST', default: 24, min: 0.01, max: 100_000, prefix: '$' },
  },
  how: [
    'Ingredient costs are added up and increased for waste. Food cost percentage is that cost divided by the menu price before GST. The suggested price is cost divided by your target, plus 15% GST.',
    'Wages, rent, power, card fees and delivery app commission all come out of what is left, so check a dish that takes a lot of labour separately.',
  ],
  sources: ['ird-gst'],
  run({ items, waste, target, price }) {
    const lines = parseLines(items, 1, 'Beef patty, 2.80');
    const cost = lines.reduce((t, l) => t + l.values[0], 0) / (1 - waste / 100);
    if (cost === 0) throw new ToolError('Give at least one ingredient a cost above $0.');
    const net = price / (1 + RATES.gst);
    return {
      results: [
        { label: 'Menu price for your target', value: money((cost / (target / 100)) * (1 + RATES.gst)) },
        { label: 'Cost of one serve', value: money(cost) },
        { label: 'Food cost at your price', value: pct((cost / net) * 100, 1) },
        { label: 'Left after food and GST at your price', value: money(net - cost) },
      ],
      tables: [{
        caption: 'Ingredients', head: ['Ingredient', 'Cost', 'Share'],
        rows: lines.map((l) => [l.name, money(l.values[0]), pct((l.values[0] / (cost * (1 - waste / 100))) * 100, 1)]),
      }],
    };
  },
});
