import { money, pct } from '../../lib/format';
import { RATES } from '../../data/rates';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'renovation-budget',
  category: 'home-diy',
  title: 'Renovation budget calculator',
  summary: 'List your renovation costs line by line, then add GST and a contingency to see the full budget and any gap in your money.',
  keywords: ['renovation budget calculator nz', 'renovation cost spreadsheet', 'renovation contingency', 'bathroom renovation budget'],
  inputs: {
    items: { type: 'textarea', label: 'Costs, one per line', default: 'Kitchen, 25000\nElectrician, 4500\nPlumber, 5000\nFlooring, 6000\nPainting, 3500', help: 'Write a name then an amount, such as: Kitchen, 25000. The starting amounts are examples only.' },
    gst: { type: 'select', label: 'Prices you listed', options: { incl: 'Include GST', excl: 'Do not include GST' }, default: 'incl' },
    contingency: { type: 'number', label: 'Contingency', default: 15, min: 0, max: 100, suffix: '%', help: '15% to 20% is common for older homes, where surprises turn up once walls are opened.' },
    funds: { type: 'number', label: 'Money you have', default: 50000, min: 0, max: 10000000, prefix: '$' },
  },
  how: [
    'Your lines are added up. If the prices leave out GST, 15% is added. The contingency is then worked out on the GST-inclusive total.',
    'The gap compares the full budget with the money you have.',
  ],
  sources: ['ird-gst', 'building'],
  run({ items, gst, contingency, funds }) {
    const rows = items.split('\n').filter((l) => l.trim()).map((line) => {
      const m = /^(.+?)[,:\s]+\$?(\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)$/.exec(line.trim());
      // "Kitchen, 25,00" would otherwise read as a kitchen called "Kitchen, 25" that costs nothing.
      if (!m || /[,:]\s*\$?\d+$/.test(m[1])) throw new ToolError(`Check this line: “${line.trim()}”. Write a name then an amount, such as: Kitchen, 25000.`);
      return { name: m[1], cost: Number(m[2].replace(/[ ,]/g, '')) };
    });
    const listed = rows.reduce((t, r) => t + r.cost, 0);
    if (listed === 0) throw new ToolError('Enter at least one cost above zero.');
    const tax = gst === 'excl' ? listed * RATES.gst : 0;
    const spare = ((listed + tax) * contingency) / 100;
    const total = listed + tax + spare;
    return {
      results: [
        { label: 'Full budget', value: money(total) },
        { label: 'Costs listed', value: money(listed) },
        { label: 'GST added', value: money(tax) },
        { label: 'Contingency in dollars', value: money(spare) },
        funds >= total ? { label: 'Left over', value: money(funds - total) } : { label: 'Still to find', value: money(total - funds) },
      ],
      tables: [{ caption: 'Your list', head: ['Item', 'Cost', 'Share'], rows: rows.map((r) => [r.name, money(r.cost), pct((r.cost / listed) * 100, 1)]) }],
      notes: ['Remember consents, design, skip bins, asbestos testing and somewhere to live or cook during the work.', 'Residential building work worth $30,000 or more including GST needs a written contract. Ask the builder for the disclosure statement too.'],
    };
  },
});
