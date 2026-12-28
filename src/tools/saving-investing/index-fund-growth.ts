import { futureValue } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, percent, PIR, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'index-fund-growth',
  category: 'saving-investing',
  title: 'Regular investing growth calculator',
  summary: 'See what monthly investing in an index fund could grow to after fund fees and PIE tax, and how much those costs take out.',
  keywords: ['index fund calculator nz', 'investment calculator nz', 'monthly investing growth', 'managed fund returns after tax'],
  inputs: {
    start: dollars('Already invested', 1000),
    monthly: dollars('Invest each month', 300),
    growth: percent('Return before fees and tax', 7, { min: -10, max: 20, suffix: '% a year', help: 'A guess about the future, not a promise. Try lower numbers too.' }),
    fee: percent('Fund fee', 0.25, { max: 5, suffix: '% a year' }),
    kind: {
      type: 'select', label: 'The fund holds', default: 'overseas',
      options: { overseas: 'Overseas shares (taxed on 5% of value)', local: 'NZ or Australian shares (taxed on dividends)' },
    },
    yield: percent('Taxable dividends', 2, { max: 10, suffix: '% a year', help: 'An estimate. Check the fund fact sheet.', showIf: { field: 'kind', in: ['local'] } }),
    pir: { type: 'select', label: 'Your PIR', options: PIR, default: '28.0' },
    years: whole('Time', 20, { min: 1, max: 50, suffix: 'years' }),
  },
  how: [
    'Yearly return = return before costs, less the fund fee, less PIE tax. It is turned into a monthly rate, with money going in at the end of each month.',
    'PIEs holding overseas shares are generally taxed on 5% of their value a year at your PIR, whatever the actual return. For NZ shares and most listed Australian shares, PIEs are taxed on dividends, not gains. Imputation credits would lower that tax and are ignored here.',
    'Real returns go up and down from year to year. This is a steady-growth illustration, not a forecast or advice.',
  ],
  sources: ['ird-pir', 'ird-fif'],
  run({ start, monthly, growth, fee, kind, yield: dividend, pir, years }) {
    const tax = ((kind === 'overseas' ? 5 : dividend) * Number(pir)) / 100;
    const net = growth - fee - tax;
    const labels = yearLabels(years);
    const grow = (annual: number) => {
      const r = (1 + annual / 100) ** (1 / 12) - 1;
      return labels.map((_, y) => futureValue(start, monthly, r, y * 12));
    };
    const [after, before] = [grow(net), grow(growth)];
    const paidIn = start + monthly * 12 * years;
    return {
      results: [
        { label: 'Value after fees and tax', value: money(after[years], 0) },
        { label: 'You put in', value: money(paidIn, 0) },
        { label: 'Growth', value: money(after[years] - paidIn, 0) },
        { label: 'Return after costs', value: `${pct(net)} a year` },
        { label: 'Fees and tax reduce the total by', value: money(before[years] - after[years], 0) },
      ],
      charts: [{
        type: 'line', title: 'Investment value', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'After fees and tax', values: after }, { name: 'Before fees and tax', values: before }],
      }],
    };
  },
});
