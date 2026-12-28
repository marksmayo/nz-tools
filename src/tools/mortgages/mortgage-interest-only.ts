import { amortise, payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { byYear, dollars, wholeYears, yearLabels, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-interest-only',
  category: 'mortgages',
  title: 'Interest-only vs principal and interest',
  summary: 'Compare an interest-only period with paying principal from day one: the payments, the jump later and the total cost.',
  keywords: ['interest only mortgage nz', 'interest only calculator', 'principal and interest vs interest only', 'interest only home loan'],
  inputs: {
    loan: dollars('Loan amount', 500_000, { min: 1 }),
    rate: yearlyRate('Interest rate', 5.5),
    years: wholeYears('Total loan term', 30),
    only: wholeYears('Interest-only period', 5),
  },
  how: [
    'During the interest-only period you pay just the monthly interest and the balance does not move. After that the whole loan has to be repaid over the years that are left, so repayments jump.',
    'The principal and interest loan repays the same amount every month over the full term at the same rate. Some lenders charge more for interest-only loans, which would add to the difference.',
  ],
  run({ loan, rate, years, only }) {
    if (only >= years) throw new ToolError('Make the interest-only period shorter than the total loan term.');
    const r = rate / 1200;
    const table = payment(loan, r, years * 12);
    const later = payment(loan, r, (years - only) * 12);
    const full = amortise(loan, r, table);
    const after = amortise(loan, r, later);
    const interestOnly = loan * r;
    const wait = Array<number>(only * 12).fill(loan);
    return {
      results: [
        { label: 'Interest-only repayment', value: money(interestOnly) },
        { label: 'Principal and interest repayment', value: money(table) },
        { label: 'Repayment after interest-only ends', value: money(later) },
        { label: 'Extra interest over the loan', value: money(interestOnly * only * 12 + after.interest - full.interest, 0) },
      ],
      charts: [{
        type: 'line', title: 'Balance owing', labels: yearLabels(years), xLabel: 'Years', format: 'money',
        series: [
          { name: 'Interest-only first', values: byYear([...wait, ...after.balances], 12, years) },
          { name: 'Principal and interest', values: byYear(full.balances, 12, years) },
        ],
      }],
      notes: ['Repayments are monthly.'],
    };
  },
});
