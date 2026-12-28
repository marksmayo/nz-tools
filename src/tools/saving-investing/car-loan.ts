import { balanceAfter, FREQUENCY, payment, PER_YEAR } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'car-loan',
  category: 'saving-investing',
  title: 'Car finance calculator',
  summary: 'Work out car loan repayments with a deposit, trade-in, fees and a balloon payment, and what the car really costs in total.',
  keywords: ['car loan calculator nz', 'car finance calculator', 'balloon payment calculator', 'vehicle finance repayments'],
  inputs: {
    price: dollars('Car price', 25_000, { min: 100 }),
    deposit: dollars('Deposit and trade-in', 5000),
    fees: dollars('Fees added to the loan', 400, { max: 20_000, help: 'Establishment fee, security registration, dealer fee.' }),
    rate: percent('Interest rate', 11.95, { suffix: '% a year', help: 'An example. Use the rate in your offer.' }),
    years: whole('Loan term', 5, { min: 1, max: 8, suffix: 'years' }),
    balloon: dollars('Balloon payment at the end', 0, { help: 'A lump sum still owing after the last repayment.' }),
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'fortnightly' },
  },
  how: [
    'You borrow the price less your deposit, plus fees. Repayments clear that loan down to the balloon by the end of the term.',
    'A balloon lowers each repayment but costs more interest, and you need the cash, a new loan or a sale to clear it.',
    'Insurance, rego and running costs are extra. A 0% deal may hide a higher price, so compare the total with the cash price.',
  ],
  run({ price, deposit, fees, rate, years, balloon, frequency }) {
    if (deposit >= price) throw new ToolError('The deposit covers the whole price, so there is nothing to finance.');
    const loan = price - deposit + fees;
    if (balloon >= loan) throw new ToolError('The balloon payment must be smaller than the loan.');
    const p = PER_YEAR[frequency];
    const r = rate / 100 / p;
    const n = years * p;
    const pay = payment(loan - balloon * (1 + r) ** -n, r, n);
    const paid = pay * n + balloon;
    const labels = yearLabels(years);
    return {
      results: [
        { label: `${FREQUENCY[frequency]} repayment`, value: money(pay) },
        { label: 'Loan amount', value: money(loan) },
        { label: 'Total interest', value: money(paid - loan) },
        { label: 'Total cost of the car', value: money(paid + deposit) },
        { label: 'Extra over the cash price', value: money(paid + deposit - price) },
      ],
      charts: [{
        type: 'line', title: 'Loan balance', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'Still owing before any balloon is paid', values: labels.map((_, y) => Math.max(0, balanceAfter(loan, r, pay, y * p))) }],
      }],
    };
  },
});
