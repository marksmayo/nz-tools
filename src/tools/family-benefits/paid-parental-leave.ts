import { RATES } from '../../data/rates';
import { money, plural } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'paid-parental-leave',
  category: 'family-benefits',
  title: 'Paid parental leave calculator',
  summary: 'Estimate your weekly paid parental leave before and after tax, the 26 week total, and the drop from your normal pay.',
  keywords: ['paid parental leave calculator nz', 'maternity leave pay nz', 'parental leave payment 2026', 'ppl maximum weekly'],
  inputs: {
    pay: { type: 'number', label: 'Normal weekly pay before tax', default: 1300, min: 0, max: 100_000, prefix: '$', help: 'If your hours vary, use your average weekly earnings.' },
    work: { type: 'select', label: 'You are', options: { employee: 'An employee', self: 'Self-employed' }, default: 'employee' },
    weeks: { type: 'number', label: 'Weeks you will take', default: 26, min: 1, max: 26, integer: true, suffix: 'weeks', help: 'Use fewer if you are passing some weeks to your partner.' },
    topUp: { type: 'number', label: 'Employer top-up', default: 0, min: 0, max: 100_000, prefix: '$', suffix: 'a week before tax' },
  },
  how: [
    'From 1 July 2026 the payment is your normal weekly pay up to $811.05 before tax, for up to 26 weeks. Self-employed people get at least $239.50.',
    'After-tax figures treat the weekly amount as if it were earned all year on tax code M, with the ACC levy taken off normal pay and any top-up but not off the parental leave payment. KiwiSaver and student loan are left out.',
    'You must meet the work test of an average of 10 hours a week for 26 of the 52 weeks before the due date. Inland Revenue makes the decision.',
  ],
  sources: ['employment-parental-leave', 'ird-tax-rates'],
  run({ pay, work, weeks, topUp }) {
    const { maxWeekly, minSelfEmployed } = RATES.parentalLeave;
    const payment = Math.min(maxWeekly, work === 'self' ? Math.max(pay, minSelfEmployed) : pay);
    const usual = takeHome(pay * 52).net / 52;
    const leave = takeHome((payment + topUp) * 52);
    const net = payment + topUp - leave.tax / 52 - takeHome(topUp * 52).acc / 52;
    return {
      results: [
        { label: 'Weekly payment before tax', value: money(payment) },
        { label: 'Weekly money after tax', value: money(net) },
        { label: 'Total after tax', value: money(net * weeks, 0) },
        { label: 'Normal weekly pay after tax', value: money(usual) },
        { label: 'Change in weekly income', value: money(net - usual) },
        { label: 'Weeks left for your partner', value: plural(RATES.parentalLeave.weeks - weeks, 'week') },
      ],
    };
  },
});
