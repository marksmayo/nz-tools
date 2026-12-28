import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { studentLoan } from '../../lib/tax';
import { PERIOD_NAMES, PERIODS } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'student-loan-repayment',
  category: 'tax-pay',
  title: 'Student loan deductions from pay',
  summary: 'See how much comes out of each pay for your student loan, and the pay you can earn before repayments start.',
  keywords: ['student loan repayment calculator nz', 'student loan 12%', 'student loan repayment threshold', 'sl tax code deductions'],
  inputs: {
    pay: { type: 'number', label: 'Pay before tax', default: 1_300, min: 0, max: 10_000_000, prefix: '$' },
    period: { type: 'select', label: 'Paid per', options: PERIOD_NAMES, default: 'weekly' },
    job: { type: 'select', label: 'This pay is from', options: { main: 'My main job (M SL or ME SL)', second: 'A second job (SB SL, S SL, SH SL, ST SL or SA SL)' }, default: 'main' },
  },
  how: [
    'In a main job you repay 12% of each dollar over the threshold for that pay period. The yearly threshold is $24,128, which is $464 a week, for 1 April 2026 to 31 March 2027.',
    'In a second job there is no threshold, so 12% comes off every dollar. If your main job pays under the threshold, you can ask Inland Revenue for a special deduction rate on the second job.',
    'Each pay is treated on its own. A big week can trigger a deduction even if your year stays under the threshold. This covers wages for people living in New Zealand.',
  ],
  sources: ['ird-student-loan'],
  run({ pay, period, job }) {
    const { threshold, rate } = RATES.studentLoan;
    const per = PERIODS[period];
    const free = job === 'main' ? threshold / per : 0;
    const cut = Math.max(0, pay - free) * rate;
    const labels = Array.from({ length: 14 }, (_, i) => (i + 2) * 10_000);
    return {
      results: [
        { label: 'Student loan deduction each pay', value: money(cut) },
        { label: 'Repaid over a full year', value: money(cut * per) },
        { label: 'Pay you can earn before repaying', value: money(free) },
        { label: 'Share of this pay', value: pct(pay === 0 ? 0 : (cut / pay) * 100) },
      ],
      charts: [{
        type: 'bar', title: 'Yearly repayment by main job salary', labels: labels.map((n) => money(n, 0)), xLabel: 'Salary', format: 'money',
        series: [{ name: 'Repayment', values: labels.map(studentLoan) }],
      }],
    };
  },
});
