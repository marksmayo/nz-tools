import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'staff-turnover-cost',
  category: 'work-leave',
  title: 'Staff turnover cost calculator',
  summary: 'Put a dollar figure on losing a team member: hiring, cover while the job is empty, training and the slow first months.',
  keywords: ['staff turnover cost nz', 'cost of replacing an employee', 'recruitment cost calculator', 'staff retention'],
  inputs: {
    salary: { type: 'number', label: 'Salary of the role', default: 78_000, min: 1, max: 5_000_000, prefix: '$' },
    hiring: { type: 'number', label: 'Advertising and agency fees', default: 3_000, min: 0, max: 1_000_000, prefix: '$' },
    hours: { type: 'number', label: 'Staff hours spent hiring and training', default: 60, min: 0, max: 5_000, suffix: 'hours' },
    hourly: { type: 'number', label: 'Cost of those hours', default: 50, min: 0, max: 1_000, prefix: '$', suffix: 'an hour' },
    vacant: { type: 'number', label: 'Weeks the job is empty', default: 6, min: 0, max: 104, suffix: 'weeks' },
    cover: { type: 'number', label: 'Extra cost each empty week', default: 400, min: 0, max: 100_000, prefix: '$', help: 'Overtime, temps or lost sales, less the wages you save. An estimate.' },
    ramp: { type: 'number', label: 'Weeks to get up to speed', default: 12, min: 0, max: 104, suffix: 'weeks' },
    output: { type: 'number', label: 'Average output in that time', default: 60, min: 0, max: 100, suffix: '%', help: 'Compared with someone experienced. An estimate.' },
    leavers: { type: 'number', label: 'People who leave this kind of role a year', default: 2, min: 0, max: 1_000, suffix: 'people' },
  },
  how: [
    'The cost of one leaver is hiring fees, plus staff time, plus cover while the job is empty, plus the wages paid for output you do not get while the new person learns.',
    'The defaults are examples to replace, not New Zealand averages. Leave payouts, customer relationships and team morale are not counted.',
  ],
  run({ salary, hiring, hours, hourly, vacant, cover, ramp, output, leavers }) {
    const parts = [
      ['Advertising and agency', hiring], ['Staff time', hours * hourly], ['Cover while empty', vacant * cover],
      ['Slow start', (salary / 52) * ramp * (1 - output / 100)],
    ] as const;
    const each = parts.reduce((t, [, v]) => t + v, 0);
    return {
      results: [
        { label: 'Cost of one person leaving', value: money(each, 0) },
        { label: 'Share of the salary', value: pct((each / salary) * 100, 1) },
        { label: 'Cost a year', value: money(each * leavers, 0) },
        { label: 'Saved by keeping one more person in ten', value: money((each * leavers) / 10, 0) },
      ],
      charts: [{
        type: 'bar', title: 'What one person leaving costs', labels: parts.map(([name]) => name), format: 'money',
        series: [{ name: 'Cost', values: parts.map(([, v]) => v) }],
      }],
    };
  },
});
