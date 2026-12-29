import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { commission } from '../../lib/property';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'real-estate-commission',
  category: 'property',
  title: 'Real estate commission calculator',
  summary: 'Compare two agents’ commission on the same sale price, with tiered rates, fixed fees and GST worked out for you.',
  keywords: ['real estate commission calculator nz', 'real estate agent fees', 'compare real estate agents commission', 'agent commission gst'],
  inputs: {
    price: dollars('Sale price', 850_000, { min: 1 }),
    base1: dollars('Agent 1 fixed fee', 500, { help: 'All rates and fees are before GST. These are typical examples, so copy the real ones from each agency agreement.' }),
    first1: percent('Agent 1 first rate', 3.95, { max: 10 }),
    tier1: dollars('Agent 1 first rate applies up to', 400_000),
    rest1: percent('Agent 1 rate on the rest', 2, { max: 10 }),
    base2: dollars('Agent 2 fixed fee', 0),
    first2: percent('Agent 2 first rate', 2.5, { max: 10 }),
    tier2: dollars('Agent 2 first rate applies up to', 1_000_000),
    rest2: percent('Agent 2 rate on the rest', 2, { max: 10 }),
  },
  how: [
    'Commission is the fixed fee, plus the first rate on the price up to the tier, plus the second rate on anything above it. GST of 15% is added at the end.',
    'For a flat rate, enter the same percentage in both rate boxes. A cheaper agent is only better if the sale price holds up.',
  ],
  sources: ['ird-gst'],
  run(v) {
    const terms = [
      { base: v.base1, first: v.first1, tier: v.tier1, rest: v.rest1 },
      { base: v.base2, first: v.first2, tier: v.tier2, rest: v.rest2 },
    ];
    const [a, b] = terms.map((t) => commission(v.price, t));
    const gap = Math.abs(a.total - b.total);
    const prices = [0.6, 0.8, 1, 1.2, 1.4].map((m) => v.price * m);
    const row = (name: string, c: typeof a) => [name, money(c.before), money(c.gst), money(c.total), pct((c.total / v.price) * 100)];
    return {
      results: [
        { label: 'Agent 1 commission with GST', value: money(a.total) },
        { label: 'Agent 2 commission with GST', value: money(b.total) },
        { label: 'Cheaper agent', value: gap < 0.005 ? 'Both the same' : a.total < b.total ? 'Agent 1' : 'Agent 2' },
        { label: 'Difference', value: money(gap) },
      ],
      tables: [{ caption: 'Commission breakdown', head: ['Agent', 'Before GST', 'GST', 'Total', 'Share of price'], rows: [row('Agent 1', a), row('Agent 2', b)] }],
      charts: [{
        type: 'line', title: 'Commission with GST by sale price', labels: prices.map((p) => money(p, 0)), xLabel: 'Sale price', format: 'money',
        series: terms.map((t, i) => ({ name: `Agent ${i + 1}`, values: prices.map((p) => commission(p, t).total) })),
      }],
    };
  },
});
