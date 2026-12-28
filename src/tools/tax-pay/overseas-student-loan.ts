import { RATES } from '../../data/rates';
import { balanceAfter, payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** source: ird-student-loan-overseas. Yearly minimum by loan balance. */
const TIERS = [[15_000, 1_000], [30_000, 2_000], [45_000, 3_000], [60_000, 4_000], [Infinity, 5_000]] as const;
const minimum = (balance: number) =>
  Math.min(balance, (TIERS.find(([upTo]) => balance <= upTo) as (typeof TIERS)[number])[1]);

export default defineTool({
  slug: 'overseas-student-loan',
  category: 'tax-pay',
  title: 'Overseas student loan calculator',
  summary: 'See the interest on a New Zealand student loan while you live overseas, your minimum repayments, and how to clear it.',
  keywords: ['student loan overseas nz', 'student loan interest overseas', 'overseas based borrower repayments', 'student loan living in australia'],
  inputs: {
    balance: { type: 'number', label: 'Loan balance', default: 40_000, min: 1, max: 1_000_000, prefix: '$' },
    rate: { type: 'number', label: 'Interest rate', default: Math.round(RATES.studentLoan.overseasInterest * 1000) / 10, min: 0, max: 30, suffix: '% a year', help: 'The rate for overseas-based borrowers from 1 April 2026 is 5.6%.' },
    years: { type: 'number', label: 'Clear the loan in', default: 5, min: 1, max: 40, integer: true, suffix: 'years' },
  },
  how: [
    'You are usually overseas-based once you have been away for about six months, and interest is then charged daily. Minimum repayments depend on your balance, not your income, and are due in two halves on 30 September and 31 March.',
    'Yearly minimums are $1,000 for a balance up to $15,000, $2,000 up to $30,000, $3,000 up to $45,000, $4,000 up to $60,000 and $5,000 above that. They go up if your balance moves into a higher tier, but do not go down as it falls. A balance of $1,000 or less is due in full.',
    'The year by year figures add interest once a year and then take off the minimum. The payment to clear the loan is a level monthly amount. Late payment interest, currency costs and repayment holidays are left out.',
  ],
  sources: ['ird-student-loan-overseas', 'ird-student-loan'],
  run({ balance, rate, years }) {
    const r = rate / 100;
    const pay = payment(balance, r / 12, years * 12);
    const balances = [balance];
    let due = minimum(balance);
    for (let y = 0; y < years; y++) {
      due = Math.max(due, minimum(balances[y]));
      balances.push(Math.max(0, balances[y] * (1 + r) - due));
    }
    const interest = balance * r;
    return {
      results: [
        { label: 'Interest in a year if you pay nothing', value: money(interest) },
        { label: 'Minimum repayment a year', value: money(minimum(balance)) },
        { label: 'Monthly payment to clear it in time', value: money(pay) },
        { label: 'Total interest on that plan', value: money(pay * years * 12 - balance) },
        { label: 'Balance if you only pay the minimum', value: money(balances[years], 0) },
      ],
      charts: [{
        type: 'line', title: 'Loan balance by year', labels: balances.map((_, i) => String(i)), xLabel: 'Years', format: 'money',
        series: [
          { name: 'Minimum repayments', values: balances },
          { name: 'Plan to clear it', values: balances.map((_, i) => Math.max(0, balanceAfter(balance, r / 12, pay, i * 12))) },
        ],
      }],
      notes: interest > minimum(balance)
        ? ['The minimum repayment does not cover the yearly interest, so the loan grows unless you pay more.']
        : ['If you cannot make a repayment, contact Inland Revenue before it is due. Overdue amounts are charged a higher rate.'],
    };
  },
});
