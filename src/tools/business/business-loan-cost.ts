import { TAX_RATE } from '../../lib/business';
import { balanceAfter, FREQUENCY, payment, PER_YEAR } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'business-loan-cost',
  category: 'business',
  title: 'Business loan cost calculator',
  summary: 'Work out business loan repayments and the real cost of borrowing after fees and the tax you save on the interest.',
  keywords: ['business loan calculator nz', 'business loan repayments', 'tax deductible interest', 'equipment finance cost'],
  inputs: {
    loan: { type: 'number', label: 'Loan amount', default: 50_000, min: 1, max: 100_000_000, prefix: '$' },
    rate: { type: 'number', label: 'Interest rate', default: 11, min: 0, max: 60, suffix: '% a year', help: 'An example. Use your lender’s quote; unsecured loans cost more.' },
    years: { type: 'number', label: 'Loan term', default: 5, min: 1, max: 30, integer: true, suffix: 'years' },
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'monthly' },
    fee: { type: 'number', label: 'Set-up fees', default: 500, min: 0, max: 1_000_000, prefix: '$' },
    tax: { type: 'select', label: 'Your tax rate', options: TAX_RATE, default: '28.0' },
  },
  how: [
    'Repayments are level, with interest charged each repayment period. Fees are paid up front, not added to the loan.',
    'Interest on money borrowed for the business is normally deductible, and so are set-up fees, though larger ones are spread over the loan. The after-tax cost takes off your tax rate times both. The loan itself is not deductible.',
    'It assumes the business makes enough profit to use the deductions. Break fees, personal guarantees and early repayment are not covered.',
  ],
  sources: ['ird-business'],
  run({ loan, rate, years, frequency, fee, tax }) {
    const perYear = PER_YEAR[frequency];
    const r = rate / 100 / perYear;
    const pay = payment(loan, r, years * perYear);
    const interest = pay * years * perYear - loan;
    const saved = ((interest + fee) * Number(tax)) / 100;
    const labels = Array.from({ length: years + 1 }, (_, i) => String(i));
    return {
      results: [
        { label: `${FREQUENCY[frequency]} repayment`, value: money(pay) },
        { label: 'Interest and fees', value: money(interest + fee) },
        { label: 'Tax saved', value: money(saved) },
        { label: 'Cost after tax', value: money(interest + fee - saved) },
        { label: 'Interest rate after tax, before fees', value: pct(rate * (1 - Number(tax) / 100)) },
      ],
      charts: [{
        type: 'line', title: 'Loan balance by year', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'Balance owing', values: labels.map((_, i) => Math.max(0, balanceAfter(loan, r, pay, i * perYear))) }],
      }],
    };
  },
});
