import { futureValue } from '../../lib/finance';
import { money, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'family-savings-goal',
  category: 'family-benefits',
  title: "Kids' education savings calculator",
  summary: "Work out how much to save each month to help pay for your child's study, allowing for rising costs and returns.",
  keywords: ['kids education savings nz', 'saving for university nz', 'childrens savings calculator', 'education fund monthly savings'],
  inputs: {
    age: { type: 'number', label: "Child's age now", default: 5, min: 0, max: 17, integer: true, suffix: 'years' },
    start: { type: 'number', label: 'Age when study starts', default: 18, min: 18, max: 30, integer: true, suffix: 'years' },
    cost: { type: 'number', label: 'Help you want to give, in today\'s money', default: 30_000, min: 0, max: 1_000_000, prefix: '$' },
    inflation: { type: 'number', label: 'Cost rises', default: 3, min: 0, max: 20, suffix: '% a year' },
    saved: { type: 'number', label: 'Saved already', default: 1000, min: 0, max: 1_000_000, prefix: '$' },
    rate: { type: 'number', label: 'Return after tax and fees', default: 4, min: 0, max: 20, suffix: '% a year', help: 'An estimate. Higher returns come with more ups and downs.' },
  },
  how: [
    'Today\'s cost is raised by inflation for each year until study starts. Your savings so far grow at the return you enter, compounded monthly, and the monthly amount fills the gap with deposits at the end of each month.',
    'Returns are not guaranteed. This is a guide, not financial advice.',
  ],
  sources: ['sorted'],
  run({ age, start, cost, inflation, saved, rate }) {
    const years = start - age;
    const r = rate / 1200;
    const goal = cost * (1 + inflation / 100) ** years;
    const grown = futureValue(saved, 0, r, years * 12);
    const monthly = Math.max(0, goal - grown) / futureValue(0, 1, r, years * 12);
    const labels = Array.from({ length: years + 1 }, (_, i) => String(age + i));
    return {
      results: [
        { label: 'Save each month', value: money(monthly) },
        { label: 'Save each week', value: money((monthly * 12) / 52) },
        { label: 'Goal when study starts', value: money(goal, 0) },
        { label: 'What you have now will grow to', value: money(grown, 0) },
        { label: 'Time to save', value: plural(years, 'year') },
      ],
      charts: [{
        type: 'line', title: 'Savings by age', labels, xLabel: "Child's age", format: 'money',
        series: [{ name: 'Savings', values: labels.map((_, i) => futureValue(saved, monthly, r, i * 12)) }, { name: 'Goal', values: labels.map(() => goal) }],
      }],
    };
  },
});
