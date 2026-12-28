import { money, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'depreciation',
  category: 'business',
  title: 'Depreciation calculator',
  summary: 'Compare diminishing value and straight line depreciation year by year, with a part first year, a table and a chart.',
  keywords: ['depreciation calculator nz', 'diminishing value vs straight line', 'ird depreciation rates', 'depreciation schedule'],
  inputs: {
    cost: { type: 'number', label: 'Cost of the asset', default: 6_000, min: 1, max: 1_000_000_000, prefix: '$', help: 'Leave GST out if you can claim it back.' },
    dv: { type: 'number', label: 'Diminishing value rate', default: 50, min: 0.1, max: 100, suffix: '%', help: 'Look up both rates for your asset in Inland Revenue’s depreciation rate finder. 50% and 40% are examples.' },
    sl: { type: 'number', label: 'Straight line rate', default: 40, min: 0.1, max: 100, suffix: '%' },
    months: { type: 'number', label: 'Months owned in the first year', default: 12, min: 1, max: 12, integer: true, suffix: 'months', help: 'Count the month you started using it as a whole month.' },
    years: { type: 'number', label: 'Years to show', default: 6, min: 1, max: 30, integer: true, suffix: 'years' },
  },
  how: [
    'Diminishing value takes the rate off what is left each year, so claims start high and shrink. Straight line takes the same share of the original cost each year until nothing is left. The first year is scaled by months owned.',
    'You must keep using the method you pick for an asset, with limited chances to change. Investment Boost, private use and selling the asset are not included.',
  ],
  sources: ['ird-business'],
  run({ cost, dv, sl, months, years }) {
    let [left, flat] = [cost, cost];
    const rows = Array.from({ length: years }, (_, i) => {
      const part = i === 0 ? months / 12 : 1;
      const a = (left * dv * part) / 100;
      const b = Math.min(flat, (cost * sl * part) / 100);
      left -= a;
      flat -= b;
      return { a, b, left, flat };
    });
    return {
      results: [
        { label: 'First year, diminishing value', value: money(rows[0].a) },
        { label: 'First year, straight line', value: money(rows[0].b) },
        { label: 'Left at the end, diminishing value', value: money(left) },
        { label: 'Left at the end, straight line', value: money(flat) },
        { label: 'Years shown', value: plural(years, 'year') },
      ],
      charts: [{
        type: 'line', title: 'Book value by year', labels: ['0', ...rows.map((_, i) => String(i + 1))], xLabel: 'Year', format: 'money',
        series: [{ name: 'Diminishing value', values: [cost, ...rows.map((r) => r.left)] }, { name: 'Straight line', values: [cost, ...rows.map((r) => r.flat)] }],
      }],
      tables: [{
        caption: 'Depreciation each year', head: ['Year', 'Diminishing value claim', 'Value left', 'Straight line claim', 'Value left'],
        rows: rows.map((r, i) => [String(i + 1), money(r.a), money(r.left), money(r.b), money(r.flat)]),
      }],
    };
  },
});
