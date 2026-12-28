import { RATES } from '../../data/rates';
import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';
import { HOLIDAYS_A_YEAR } from '../../lib/work-leave';

export default defineTool({
  slug: 'contractor-vs-employee',
  category: 'work-leave',
  title: 'Contractor rate vs salary',
  summary: 'Turn a salary into the contract day rate that leaves you no worse off after leave, KiwiSaver, ACC and gaps between jobs.',
  keywords: ['contractor vs employee nz', 'salary to contract rate', 'day rate calculator', 'contracting vs permanent'],
  inputs: {
    salary: { type: 'number', label: 'Salary before tax', default: 95_000, min: 1, max: 5_000_000, prefix: '$' },
    kiwisaver: { type: 'number', label: 'Employer KiwiSaver', default: 3.5, min: 0, max: 20, suffix: '%', help: 'The minimum is 3.5% from 1 April 2026.' },
    perks: { type: 'number', label: 'Other benefits a year', default: 0, min: 0, max: 1_000_000, prefix: '$', help: 'Bonus, phone, car park or insurance, at what they are worth to you.' },
    costs: { type: 'number', label: 'Contracting costs a year', default: 4_000, min: 0, max: 1_000_000, prefix: '$', help: 'Accountant, insurance, laptop and software. An estimate to replace.' },
    levy: { type: 'number', label: 'ACC work levies per $100', default: 0.77, min: 0, max: 20, prefix: '$', help: 'Average work levy of $0.69 plus $0.08 Working Safer levy, 2026/27. Yours depends on your industry.' },
    leave: { type: 'number', label: 'Annual leave you would take', default: 4, min: 0, max: 12, suffix: 'weeks' },
    sick: { type: 'number', label: 'Sick days', default: 5, min: 0, max: 20, suffix: 'days' },
    gap: { type: 'number', label: 'Weeks between contracts', default: 3, min: 0, max: 52, suffix: 'weeks' },
  },
  how: [
    `The day rate covers the whole job package (salary, employer KiwiSaver and perks) plus contracting costs and ACC work levies, spread over the days you can bill. Billable days are 260 less leave, ${HOLIDAYS_A_YEAR} public holidays, sick days and gaps.`,
    'An hour is a day divided by 8. Income tax and the ACC earners’ levy apply either way, so they are left out. Rates are before GST, which you add if you are registered.',
    'Calling someone a contractor does not make them one. If the job works like employment, employee rights can still apply.',
  ],
  sources: ['ird-kiwisaver', 'acc-levies', 'employment-rights'],
  run({ salary, kiwisaver, perks, costs, levy, leave, sick, gap }) {
    const days = 260 - (leave + gap) * 5 - HOLIDAYS_A_YEAR - sick;
    if (days <= 0) throw new ToolError('There are no billable days left. Reduce the weeks off or the gap between contracts.');
    const worth = salary * (1 + kiwisaver / 100) + perks;
    const levies = (Math.min(worth, RATES.acc.maxEarnings) * levy) / 100;
    const bill = worth + costs + levies;
    return {
      results: [
        { label: 'Matching day rate, plus GST', value: money(bill / days) },
        { label: 'Matching hourly rate, plus GST', value: money(bill / days / 8) },
        { label: 'Amount to bill a year', value: money(bill, 0) },
        { label: 'Billable days a year', value: num(days) },
        { label: 'What the job is worth', value: money(worth, 0) },
      ],
      tables: [{
        caption: 'What the contract has to cover', head: ['Part', 'A year'],
        rows: [['Salary', money(salary, 0)], ['KiwiSaver and benefits', money(worth - salary, 0)], ['Contracting costs', money(costs, 0)], ['ACC work levies', money(levies, 0)]],
      }],
    };
  },
});
