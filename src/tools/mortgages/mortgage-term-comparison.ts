import { FREQUENCY, payment, PER_YEAR } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-term-comparison',
  category: 'mortgages',
  title: '15 vs 20 vs 25 vs 30 year mortgage',
  summary: 'Compare repayments and total interest for 15, 20, 25 and 30 year mortgages on the same loan, side by side.',
  keywords: ['15 vs 30 year mortgage nz', 'mortgage term comparison', '25 year mortgage', 'shorter mortgage term'],
  inputs: {
    loan: dollars('Loan amount', 600_000, { min: 1 }),
    rate: yearlyRate('Interest rate', 5.5),
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'fortnightly' },
  },
  how: [
    'Each term is a standard table loan at the same rate. A shorter term means higher repayments, but far less interest because the balance falls faster.',
    'You can often get the benefit of a short term without the commitment by taking 30 years and choosing to pay more.',
  ],
  run({ loan, rate, frequency }) {
    const perYear = PER_YEAR[frequency];
    const rows = [15, 20, 25, 30].map((years) => {
      const pay = payment(loan, rate / 100 / perYear, years * perYear);
      return { label: `${years} years`, pay, interest: pay * years * perYear - loan };
    });
    const [y15, y20, y25, y30] = rows;
    return {
      results: [
        { label: 'Interest saved, 15 years instead of 30', value: money(y30.interest - y15.interest, 0) },
        { label: 'Interest saved, 20 years instead of 30', value: money(y30.interest - y20.interest, 0) },
        { label: 'Interest saved, 25 years instead of 30', value: money(y30.interest - y25.interest, 0) },
        ...rows.map((y) => ({ label: `${y.label}: ${frequency} repayment`, value: money(y.pay) })),
      ],
      charts: [{
        type: 'stacked', title: 'Total repaid by term', labels: rows.map((y) => y.label), xLabel: 'Term', format: 'money',
        series: [{ name: 'Loan', values: rows.map(() => loan) }, { name: 'Interest', values: rows.map((y) => y.interest) }],
      }],
    };
  },
});
