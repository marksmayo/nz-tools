import { amortise, FREQUENCY, payment, PER_YEAR } from '../../lib/finance';
import { money } from '../../lib/format';
import { byYear, dollars, duration, wholeYears, yearLabels, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-extra-repayments',
  category: 'mortgages',
  title: 'Extra mortgage repayments calculator',
  summary: 'See how much interest and time you save by adding a little extra to every mortgage repayment.',
  keywords: ['extra mortgage repayments nz', 'pay off mortgage faster', 'increase mortgage payments', 'mortgage overpayment calculator'],
  inputs: {
    loan: dollars('Loan balance', 500_000, { min: 1 }),
    rate: yearlyRate('Interest rate', 5.5),
    years: wholeYears('Years left', 25),
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'fortnightly' },
    extra: dollars('Extra each repayment', 100),
  },
  how: [
    'We work out your normal table loan repayment, add the extra to every repayment, and run both loans until they reach zero.',
    'The rate is held steady for the whole loan. On a fixed rate, check your limit first: many banks charge a fee if you increase repayments by more than their allowance.',
  ],
  run({ loan, rate, years, frequency, extra }) {
    const perYear = PER_YEAR[frequency];
    const r = rate / 100 / perYear;
    const pay = payment(loan, r, years * perYear);
    const base = amortise(loan, r, pay);
    const faster = amortise(loan, r, pay + extra);
    const months = (n: number) => (n * 12) / perYear;
    return {
      results: [
        { label: 'Interest saved', value: money(base.interest - faster.interest, 0) },
        { label: 'Time saved', value: duration(months(base.periods - faster.periods)) },
        { label: 'Mortgage-free in', value: duration(months(faster.periods)) },
        { label: `New ${frequency} repayment`, value: money(pay + extra) },
      ],
      charts: [{
        type: 'line', title: 'Balance with and without the extra', labels: yearLabels(years), xLabel: 'Years', format: 'money',
        series: [
          { name: 'Normal repayments', values: byYear(base.balances, perYear, years) },
          { name: 'With extra', values: byYear(faster.balances, perYear, years) },
        ],
      }],
    };
  },
});
