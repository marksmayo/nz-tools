import { TAX_RATE } from '../../lib/business';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'investment-boost',
  category: 'business',
  title: 'Investment Boost calculator',
  summary: 'See the tax you save in year one from the 20% Investment Boost deduction, and how it compares with normal depreciation.',
  keywords: ['investment boost calculator nz', '20% deduction new assets', 'investment boost ute', 'budget 2025 investment boost'],
  inputs: {
    cost: { type: 'number', label: 'Cost of the new asset', default: 60_000, min: 1_000.01, max: 1_000_000_000, prefix: '$', help: 'Leave GST out if you can claim it back. Assets of $1,000 or less are written off in full instead.' },
    dv: { type: 'number', label: 'Diminishing value depreciation rate', default: 30, min: 0, max: 100, suffix: '%', help: 'An example. New commercial and industrial buildings are 0%, but still get the boost.' },
    months: { type: 'number', label: 'Months owned in the first year', default: 12, min: 1, max: 12, integer: true, suffix: 'months' },
    business: { type: 'number', label: 'Business use', default: 100, min: 1, max: 100, suffix: '%' },
    tax: { type: 'select', label: 'Your tax rate', options: TAX_RATE, default: '28.0' },
  },
  how: [
    'You deduct 20% of the cost in the year the asset is first available to use, then depreciate the other 80% as normal. The comparison is the same asset with depreciation only.',
    'It mostly brings deductions forward: later years are smaller, so the lasting gain is cash flow. For assets with a 0% depreciation rate the deduction is extra.',
    'The asset must be new, or new to New Zealand, and first available to use on or after 22 May 2025. Land, most residential buildings, trading stock and intangible assets do not qualify. If you sell it for more than its tax value, some of the deduction is paid back.',
  ],
  sources: ['ird-investment-boost'],
  run({ cost, dv, months, business, tax }) {
    const base = (cost * business) / 100;
    const year1 = (dv * months) / 1200;
    // Share of the depreciable amount claimed by the end of each year.
    const claimed = Array.from({ length: 11 }, (_, i) => (i === 0 ? 0 : 1 - (1 - year1) * (1 - dv / 100) ** (i - 1)));
    const normal = claimed.map((c) => base * c);
    const boosted = claimed.map((c, i) => (i === 0 ? 0 : base * (0.2 + 0.8 * c)));
    const rate = Number(tax) / 100;
    return {
      results: [
        { label: 'Extra tax saved in the first year', value: money((boosted[1] - normal[1]) * rate) },
        { label: 'Investment Boost deduction', value: money(base * 0.2) },
        { label: 'Total first year deduction', value: money(boosted[1]) },
        { label: 'First year deduction without the boost', value: money(normal[1]) },
        { label: 'Total tax saved in the first year', value: money(boosted[1] * rate) },
      ],
      charts: [{
        type: 'line', title: 'Total deducted so far', labels: claimed.map((_, i) => String(i)), xLabel: 'Year', format: 'money',
        series: [{ name: 'With Investment Boost', values: boosted }, { name: 'Depreciation only', values: normal }],
      }],
    };
  },
});
