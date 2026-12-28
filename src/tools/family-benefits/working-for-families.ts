import { RATES } from '../../data/rates';
import { workingForFamilies } from '../../lib/family-benefits';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'working-for-families',
  category: 'family-benefits',
  title: 'Working for Families calculator',
  summary: 'Estimate your weekly Working for Families payment from family income and children, including the in-work tax credit.',
  keywords: ['working for families calculator', 'family tax credit nz', 'in work tax credit', 'wff calculator 2026'],
  inputs: {
    income: { type: 'number', label: 'Family income before tax', default: 80_000, min: 0, max: 5_000_000, prefix: '$', suffix: 'a year', help: 'Both parents together.' },
    children: { type: 'number', label: 'Children 18 or under in your care', default: 2, min: 1, max: 12, integer: true },
    inWork: { type: 'checkbox', label: 'Working and not on a main benefit', default: true, help: 'Needed for the in-work tax credit.' },
  },
  how: [
    'For 2026/27 the family tax credit is $7,921 a year for the eldest child and $6,454 for each other child. The in-work tax credit is $147 a week, plus $15 for each child after the third.',
    'The total drops by 27.5 cents for each dollar of family income over $44,900.',
    'This assumes full-time care for the whole year. It leaves out Best Start, the minimum family tax credit, shared care, and extra income that Inland Revenue counts such as trust or rental income. Inland Revenue makes the decision.',
  ],
  sources: ['ird-wff'],
  run({ income, children, inWork }) {
    const c = workingForFamilies(income, children, inWork);
    const incomes = Array.from({ length: 17 }, (_, i) => 40_000 + i * 10_000);
    return {
      results: [
        { label: 'Weekly payment', value: money(c.total / 52) },
        { label: 'Fortnightly payment', value: money(c.total / 26) },
        { label: 'Yearly total', value: money(c.total, 0) },
        { label: 'Payments stop at family income of', value: money(RATES.wff.threshold + (c.familyCredit + c.inWorkCredit) / RATES.wff.abatement, 0) },
      ],
      tables: [{
        caption: 'How it is worked out', head: ['Part', 'A year', 'A week'],
        rows: ([['Family tax credit', c.familyCredit], ['In-work tax credit', c.inWorkCredit], ['Reduction for income', -c.abatement]] as const)
          .map(([n, v]) => [n, money(v, 0), money(v / 52)]),
      }],
      charts: [{
        type: 'line', title: 'Weekly payment by family income', labels: incomes.map((i) => `$${num(i / 1000)}k`), xLabel: 'Family income before tax', format: 'money',
        series: [{ name: 'Weekly payment', values: incomes.map((i) => workingForFamilies(i, children, inWork).total / 52) }],
      }],
    };
  },
});
