import { RATES } from '../../data/rates';
import { addDays, addMonths, diffDays, longDate } from '../../lib/dates';
import { bestStartYearly } from '../../lib/family-benefits';
import { money } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'best-start',
  category: 'family-benefits',
  title: 'Best Start payment calculator',
  summary: 'Estimate your weekly Best Start payment by birth date and income, and what is left to come before your child turns three.',
  keywords: ['best start payment nz', 'best start calculator', 'baby payment ird', 'best start income test 2026'],
  inputs: {
    birth: { type: 'date', label: "Child's birth date or due date", default: '2026-09-01' },
    today: { type: 'date', label: 'Work it out from', default: 'today' },
    income: { type: 'number', label: 'Family income before tax', default: 85_000, min: 0, max: 5_000_000, prefix: '$', suffix: 'a year' },
    leaveWeeks: { type: 'number', label: 'Weeks of paid parental leave still to come', default: 0, min: 0, max: 26, integer: true, suffix: 'weeks', help: 'Best Start is not paid for weeks when you get paid parental leave.' },
  },
  how: [
    'For 2026/27 Best Start is worth up to $4,041 a year, about $78 a week, until the child turns three. It drops by 21 cents for each dollar of family income over $79,000.',
    'We treat the first year as income tested only for children born on or after 1 April 2026. Check with Inland Revenue if your child was born before that.',
    'The remaining total uses the current rate and your current income for the whole time. Shared care and multiple births are not included.',
  ],
  sources: ['ird-wff'],
  run({ birth, today, income, leaveWeeks }) {
    const third = addMonths(birth, 36);
    if (today >= third) throw new ToolError('Best Start stops when the child turns three, so there is nothing more to pay.');
    const start = [today, birth].sort()[1];
    const tested = bestStartYearly(income) / 52;
    const free = birth < '2026-04-01';
    const first = free ? RATES.wff.bestStart / 52 : tested;
    const one = addMonths(birth, 12);
    const firstWeeks = Math.max(0, diffDays(start, one)) / 7;
    const laterWeeks = diffDays(start, third) / 7 - firstWeeks;
    const onLeaveFirst = Math.min(leaveWeeks, firstWeeks);
    const left = (firstWeeks - onLeaveFirst) * first + Math.max(0, laterWeeks - (leaveWeeks - onLeaveFirst)) * tested;
    return {
      results: [
        { label: 'Weekly payment now', value: money(start < one ? first : tested) },
        { label: 'Weekly payment from age one', value: money(tested) },
        { label: 'Estimated total still to come', value: money(left, 0) },
        { label: 'Last day of payments', value: longDate(addDays(third, -1)) },
        { label: 'No income-tested payment above', value: money(RATES.wff.bestStartThreshold + RATES.wff.bestStart / RATES.wff.bestStartAbatement, 0) },
      ],
    };
  },
});
