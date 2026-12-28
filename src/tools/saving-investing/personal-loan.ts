import { FREQUENCY, payment, PER_YEAR, presentValue, solve } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, percent, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'personal-loan',
  category: 'saving-investing',
  title: 'Personal loan calculator',
  summary: 'Work out personal loan repayments, what the fees and interest add up to, and the true yearly rate once fees are counted.',
  keywords: ['personal loan calculator nz', 'loan repayment calculator', 'true interest rate with fees', 'personal loan cost'],
  inputs: {
    amount: dollars('Amount you need', 10_000, { min: 100 }),
    rate: percent('Interest rate', 13.95, { suffix: '% a year', help: 'An example. Lenders set your rate from your credit history.' }),
    years: whole('Loan term', 3, { min: 1, max: 10, suffix: 'years' }),
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'fortnightly' },
    setup: dollars('Establishment fee', 250, { max: 10_000, help: 'Added to the loan.' }),
    admin: dollars('Admin fee with each repayment', 0, { max: 100 }),
  },
  how: [
    'The establishment fee is added to the amount you borrow, so you pay interest on it. The admin fee is added to each repayment.',
    'The true rate is the interest rate that would give the same repayments on just the money you received. Use it to compare loans with different fees.',
    'Lenders must tell you the fees and interest before you sign. Late fees, insurance and early repayment charges are not included.',
  ],
  run({ amount, rate, years, frequency, setup, admin }) {
    const p = PER_YEAR[frequency];
    const n = years * p;
    const pay = payment(amount + setup, rate / 100 / p, n) + admin;
    const trueRate = solve((r) => presentValue(pay, r, n) - amount, 0, 2);
    return {
      results: [
        { label: `${FREQUENCY[frequency]} repayment`, value: money(pay) },
        { label: 'True yearly rate with fees', value: pct(trueRate * p * 100) },
        { label: 'Total to repay', value: money(pay * n) },
        { label: 'Interest', value: money(pay * n - admin * n - setup - amount) },
        { label: 'Fees', value: money(setup + admin * n) },
      ],
    };
  },
});
