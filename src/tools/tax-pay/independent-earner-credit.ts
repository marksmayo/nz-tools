import { money } from '../../lib/format';
import { IETC, ietc } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'independent-earner-credit',
  category: 'tax-pay',
  title: 'Independent earner tax credit (IETC) calculator',
  summary: 'Check whether you can get the independent earner tax credit, worth up to $520 a year, and how much at your income.',
  keywords: ['ietc calculator', 'independent earner tax credit', 'me tax code', '$520 tax credit nz'],
  inputs: {
    income: { type: 'number', label: 'Total income for the year', default: 60_000, min: 0, max: 10_000_000, prefix: '$', help: 'From all sources, before tax.' },
    months: { type: 'number', label: 'Full months you qualified', default: 12, min: 0, max: 12, integer: true, suffix: 'months', help: 'Leave out months you were on a benefit, got Working for Families or were not a tax resident.' },
    support: { type: 'select', label: 'Do any of these apply all year?', options: {
      none: 'None of these', wff: 'My family gets Working for Families', benefit: 'I get a main benefit', super: 'I get NZ Super or a veteran’s pension', nonresident: 'I am not a New Zealand tax resident',
    }, default: 'none' },
  },
  how: [
    'From 31 July 2024 the full credit is $520 a year on income from $24,000 to $66,000. Above that it drops by 13 cents for each extra dollar and ends at $70,000.',
    'The credit counts whole months, so half a year of eligibility gives half the amount.',
    'If you qualify, tax code ME spreads the credit through your pay. On code M you get it after the end of the tax year instead.',
  ],
  sources: ['ird-ietc', 'budget-ietc'],
  run({ income, months, support }) {
    const amount = support === 'none' ? (ietc(income) * months) / 12 : 0;
    const status = support !== 'none' ? 'Not available with that income or status'
      : income < IETC.from ? `Income is under ${money(IETC.from, 0)}`
        : income >= IETC.to ? `Income is ${money(IETC.to, 0)} or more`
          : income > IETC.abateFrom ? 'Partly reduced by income' : 'Full rate';
    const labels = Array.from({ length: 27 }, (_, i) => 20_000 + i * 2_000);
    return {
      results: [
        { label: 'Credit for the year', value: money(amount) },
        { label: 'Status', value: status },
        { label: 'Worth per week over the year', value: money(amount / 52) },
      ],
      charts: [{
        type: 'line', title: 'Full-year credit by income', labels: labels.map((n) => money(n, 0)), xLabel: 'Total income', format: 'money',
        series: [{ name: 'Credit', values: labels.map(ietc) }],
      }],
    };
  },
});
