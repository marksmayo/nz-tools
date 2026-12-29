import { money, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

/** Care cost percentage for the share of nights in care. Each parent's figure adds to 100. */
const careCost = (nights: number) => {
  const share = (nights / 365) * 100;
  const less = Math.floor(Math.min(share, 100 - share) + 1e-9);
  const cost = less < 28 ? 0 : less < 35 ? 24 : less < 48 ? 25 + 2 * (less - 35) : 50;
  return share <= 50 ? cost : 100 - cost;
};
const MIN = 1211;
export default defineTool({
  slug: 'child-support-estimate',
  category: 'family-benefits',
  title: 'Child support formula estimate',
  summary: 'Follow the child support formula step by step from both incomes and nights in care, and estimate who pays and how much.',
  keywords: ['child support calculator nz', 'child support formula nz', 'how much child support will i pay', 'ird child support estimate'],
  inputs: {
    yours: { type: 'number', label: 'Your taxable income', default: 80_000, min: 0, max: 5_000_000, prefix: '$', suffix: 'a year' },
    theirs: { type: 'number', label: "Other parent’s taxable income", default: 55_000, min: 0, max: 5_000_000, prefix: '$', suffix: 'a year' },
    allowance: { type: 'number', label: 'Living allowance for each parent', default: 30_557, min: 0, max: 200_000, prefix: '$', help: 'The standard allowance for 1 April 2026 to 31 March 2027.' },
    care: { type: 'select', label: 'Care worked out from', options: { nights: 'Nights with you', percent: 'A care cost percentage I know' }, default: 'nights' },
    nights: { type: 'number', label: 'Nights with you', default: 110, min: 0, max: 365, integer: true, suffix: 'a year', showIf: { field: 'care', in: ['nights'] } },
    percent: { type: 'number', label: 'Your care cost percentage', default: 24, min: 0, max: 100, suffix: '%', help: 'From your Inland Revenue assessment.', showIf: { field: 'care', in: ['percent'] } },
    expenditure: { type: 'number', label: 'Yearly cost of the children', default: 13_000, min: 0, max: 500_000, prefix: '$', help: 'An estimate to replace. Inland Revenue sets this from its child expenditure tables, using both incomes and the number and ages of the children.' },
  },
  how: [
    "Step 1: take the living allowance off each parent’s income. Step 2: work out your share of what is left. Step 3: take off your care cost percentage. Step 4: multiply by the yearly cost of the children. A positive answer means you pay.",
    'Care steps from nights are our estimate: under 28% of nights counts as 0%, 28% to 34% as 24%, then rising from 25% to 50% at equal care. Choose the percentage option to use the figure on your assessment.',
    'A parent with no recognised care pays at least $1,211 a year. This leaves out other dependent children, more than two carers, income from benefits and temporary exemptions. Use the Inland Revenue calculator or Community Law before you make an agreement.',
  ],
  sources: ['ird-child-support'],
  run({ yours, theirs, allowance, care, nights, percent, expenditure }) {
    const a = Math.max(0, yours - allowance);
    const b = Math.max(0, theirs - allowance);
    if (a + b === 0) throw new ToolError('Both incomes are within the living allowance, so the formula has nothing to share. Ask Inland Revenue about the minimum rate.');
    const share = (a / (a + b)) * 100;
    const mine = care === 'nights' ? careCost(nights) : percent;
    const gap = share - mine;
    const youPay = gap > 0 || (gap === 0 && mine === 0);
    const formula = (Math.abs(gap) / 100) * expenditure;
    const payerCare = youPay ? mine : 100 - mine;
    const yearly = payerCare === 0 ? Math.max(MIN, formula) : formula;
    return {
      results: [
        { label: 'Estimated result', value: yearly === 0 ? 'Nobody pays' : `${youPay ? 'You pay' : 'You receive'} ${money(yearly, 0)} a year` },
        { label: 'Each month', value: money(yearly / 12) },
        { label: 'Your share of income', value: pct(share, 1) },
        { label: 'Your care cost percentage', value: pct(mine, 1) },
        { label: 'Formula result before the minimum', value: money(formula, 0) },
      ],
    };
  },
});
