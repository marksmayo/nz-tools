import { balanceAfter, FREQUENCY, payment, PER_YEAR } from '../../lib/finance';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-repayment',
  category: 'mortgages',
  title: 'Mortgage repayment calculator',
  summary: 'Work out your weekly, fortnightly or monthly mortgage repayments, the total interest, and see your balance fall year by year.',
  keywords: ['mortgage calculator nz', 'home loan repayments', 'mortgage repayments weekly fortnightly', 'mortgage graph'],
  inputs: {
    loan: { type: 'number', label: 'Loan amount', default: 600_000, min: 1, max: 50_000_000, prefix: '$' },
    rate: { type: 'number', label: 'Interest rate', default: 5.5, min: 0, max: 30, suffix: '% a year', help: 'Use the rate your bank has offered you.' },
    years: { type: 'number', label: 'Loan term', default: 30, min: 1, max: 40, integer: true, suffix: 'years' },
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'fortnightly' },
  },
  how: [
    'This is a standard table loan: every repayment is the same, and the interest share shrinks as the balance falls.',
    'Interest is charged per repayment period at the annual rate divided by 52, 26 or 12. Banks calculate interest daily, so expect small differences.',
  ],
  run({ loan, rate, years, frequency }) {
    const perYear = PER_YEAR[frequency];
    const r = rate / 100 / perYear;
    const n = years * perYear;
    const pay = payment(loan, r, n);
    const labels = Array.from({ length: years + 1 }, (_, i) => String(i));
    return {
      results: [
        { label: `${FREQUENCY[frequency]} repayment`, value: money(pay) },
        { label: 'Total interest', value: money(pay * n - loan, 0) },
        { label: 'Total repaid', value: money(pay * n, 0) },
      ],
      charts: [{
        type: 'line', title: 'Mortgage balance by year', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'Balance owing', values: labels.map((_, i) => Math.max(0, balanceAfter(loan, r, pay, i * perYear))) }],
      }],
    };
  },
});
