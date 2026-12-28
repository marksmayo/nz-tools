import { futureValue } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { yearLabels } from '../../lib/kiwisaver-retirement';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'reverse-mortgage-calculator',
  category: 'kiwisaver-retirement',
  title: 'Reverse mortgage calculator',
  summary: 'See how a reverse mortgage grows when you make no repayments, and how much of your home you would still own.',
  keywords: ['reverse mortgage nz calculator', 'home equity release nz', 'reverse mortgage interest', 'borrow against house in retirement'],
  inputs: {
    home: { type: 'number', label: 'Home value now', default: 850_000, min: 1, max: 100_000_000, prefix: '$' },
    loan: { type: 'number', label: 'Borrowed at the start', default: 80_000, min: 0, max: 50_000_000, prefix: '$' },
    monthly: { type: 'number', label: 'Extra drawn each month', default: 0, min: 0, max: 100_000, prefix: '$' },
    rate: { type: 'number', label: 'Interest rate', default: 8, min: 0, max: 25, suffix: '% a year', help: 'An estimate. Use the rate your lender quotes. It is usually higher than a normal home loan and can change.' },
    growth: { type: 'number', label: 'House price growth', default: 2, min: -10, max: 15, suffix: '% a year', help: 'An assumption. Try 0 to be cautious.' },
    years: { type: 'number', label: 'Time until it is repaid', default: 15, min: 1, max: 40, integer: true, suffix: 'years' },
  },
  how: [
    'Interest is added to the loan every month and you pay interest on that interest, so the debt speeds up over time. Nothing is due until you sell, move into care or die.',
    'The equity left is the home value less the debt. If the debt passes the value, equity is shown as zero. Many lenders promise you will never owe more than the home sells for. Check that this is in your contract.',
    'Set-up, valuation and legal fees are left out. Borrowing now can limit your choices later, such as paying for a retirement village. Get independent legal advice, and talk to family before you sign.',
  ],
  sources: ['sorted'],
  run({ home, loan, monthly, rate, growth, years }) {
    const labels = yearLabels(years);
    const debt = labels.map((_, y) => futureValue(loan, monthly, rate / 1200, y * 12));
    const value = labels.map((_, y) => home * (1 + growth / 100) ** y);
    const equity = value.map((v, y) => Math.max(0, v - debt[y]));
    const drawn = loan + monthly * 12 * years;
    const share = (equity[years] / value[years]) * 100;
    return {
      results: [
        { label: 'Debt at the end', value: money(debt[years], 0) },
        { label: 'Home value at the end', value: money(value[years], 0) },
        { label: 'Equity left', value: money(equity[years], 0) },
        { label: 'Share of the home you still own', value: pct(share, 1) },
        { label: 'Interest added', value: money(debt[years] - drawn, 0) },
        { label: 'Total you receive', value: money(drawn, 0) },
      ],
      charts: [{
        type: 'line', title: 'Debt and equity by year', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'Debt', values: debt }, { name: 'Equity left', values: equity }],
      }],
      notes: equity[years] === 0 ? ['On these figures the debt grows past the value of the home.'] : [],
    };
  },
});
