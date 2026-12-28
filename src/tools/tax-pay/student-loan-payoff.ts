import { money } from '../../lib/format';
import { studentLoan } from '../../lib/tax';
import { duration, wholeUp } from '../../lib/tax-pay';
import { defineTool, ToolError } from '../../lib/types';

const LIMIT = 50;
/** Year-end balances until the loan is clear, and the years taken (Infinity when over the limit). */
function payOff(balance: number, salary: number, growth: number, extra: number) {
  const balances = [balance];
  for (let y = 0; y < LIMIT; y++) {
    const paid = studentLoan(salary * (1 + growth) ** y) + extra;
    const left = balances[y];
    balances.push(Math.max(0, left - paid));
    if (paid >= left) return { years: y + left / paid, balances };
  }
  return { years: Infinity, balances };
}

export default defineTool({
  slug: 'student-loan-payoff',
  category: 'tax-pay',
  title: 'Student loan payoff date',
  summary: 'Find out how many years it will take to clear your student loan, and how much sooner with extra payments.',
  keywords: ['student loan payoff calculator nz', 'how long to pay off student loan', 'voluntary student loan repayments', 'student loan calculator nz'],
  inputs: {
    balance: { type: 'number', label: 'Loan balance', default: 32_000, min: 1, max: 1_000_000, prefix: '$' },
    salary: { type: 'number', label: 'Salary before tax', default: 65_000, min: 0, max: 10_000_000, prefix: '$', suffix: 'a year' },
    growth: { type: 'number', label: 'Yearly pay growth', default: 3, min: 0, max: 20, suffix: '%', help: 'An estimate. Use 0 to be cautious.' },
    extra: { type: 'number', label: 'Extra payments', default: 20, min: 0, max: 100_000, prefix: '$', suffix: 'a week' },
  },
  how: [
    'Each year you repay 12% of pay over $24,128, plus any extra payments. Loans are interest free while you live in New Zealand, so every dollar comes off the balance.',
    'The repayment threshold is held at its 2026/27 level. If it rises, the loan takes a little longer. Fees, new borrowing and time overseas are left out.',
  ],
  sources: ['ird-student-loan'],
  run({ balance, salary, growth, extra }) {
    const plan = payOff(balance, salary, growth / 100, extra * 52);
    if (plan.years === Infinity) throw new ToolError(`At this rate the loan is not clear after ${LIMIT} years. Add extra payments or a higher salary.`);
    const base = payOff(balance, salary, growth / 100, 0);
    const show = (years: number) => (years === Infinity ? `More than ${LIMIT} years` : duration(wholeUp(years * 12)));
    const labels = plan.balances.map((_, i) => String(i));
    return {
      results: [
        { label: 'Time to clear the loan', value: show(plan.years) },
        { label: 'Time without extra payments', value: show(base.years) },
        { label: 'Repaid from pay in the first year', value: money(studentLoan(salary)) },
        { label: 'Extra payments in the first year', value: money(extra * 52) },
      ],
      charts: [{
        type: 'line', title: 'Loan balance by year', labels, xLabel: 'Years from now', format: 'money',
        series: [{ name: 'With extra payments', values: plan.balances }, { name: 'From pay only', values: base.balances.slice(0, labels.length) }],
      }],
      notes: ['With no interest in New Zealand, extra payments clear the loan sooner but do not save you interest. Compare that with paying off a credit card or mortgage first.'],
    };
  },
});
