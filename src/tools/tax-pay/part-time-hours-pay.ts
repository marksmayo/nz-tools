import { money, pct } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { kiwisaverField, loanField, payOptions, salaryField } from '../../lib/tax-pay';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'part-time-hours-pay',
  category: 'tax-pay',
  title: 'Dropping to part-time: pay calculator',
  summary: 'See how your take-home pay changes if you cut your hours or drop a day, after tax and any savings on costs.',
  keywords: ['part time pay calculator nz', 'four day week pay', 'pro rata salary nz', 'reduce hours take home pay'],
  inputs: {
    salary: { ...salaryField, label: 'Full-time salary before tax' },
    full: { type: 'number', label: 'Hours a week now', default: 40, min: 1, max: 100, suffix: 'hours' },
    part: { type: 'number', label: 'New hours a week', default: 32, min: 1, max: 100, suffix: 'hours' },
    saved: { type: 'number', label: 'Costs saved by working less', default: 0, min: 0, max: 5_000, prefix: '$', suffix: 'a week', help: 'Such as childcare, parking or travel.' },
    kiwisaver: kiwisaverField,
    loan: loanField,
  },
  how: [
    'Your salary is cut in line with your hours, then 2026/27 tax, ACC, KiwiSaver and student loan are worked out on both amounts. Take-home pay usually falls by less than your hours do, because the pay you give up was taxed at your highest rate.',
    'Working for Families and childcare support may go up when your income falls. Employer KiwiSaver contributions go down. Neither is included.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-student-loan', 'ird-kiwisaver'],
  run({ salary, full, part, saved, kiwisaver, loan }) {
    if (part >= full) throw new ToolError('New hours must be fewer than the hours you work now.');
    const options = payOptions(kiwisaver, loan);
    const now = takeHome(salary, options);
    const then = takeHome((salary * part) / full, options);
    const drop = (now.net - then.net) / 52;
    const shares = [0.2, 0.4, 0.6, 0.8, 1];
    return {
      results: [
        { label: 'New take-home a week', value: money(then.net / 52) },
        { label: 'Take-home a week now', value: money(now.net / 52) },
        { label: 'Drop in take-home a week', value: money(drop) },
        { label: 'Better or worse off after costs saved', value: `${money(Math.abs(saved - drop))} ${saved > drop ? 'better' : 'worse'} off a week` },
        { label: 'New salary before tax', value: money(then.gross) },
        { label: 'Cut in hours', value: pct((1 - part / full) * 100, 1) },
        { label: 'Cut in take-home pay', value: pct((1 - then.net / now.net) * 100, 1) },
      ],
      charts: [{
        type: 'bar', title: 'Weekly take-home by days worked', labels: ['1 day', '2 days', '3 days', '4 days', '5 days'], format: 'money',
        series: [{ name: 'Take-home a week', values: shares.map((s) => takeHome(salary * s, options).net / 52) }],
      }],
      notes: ['The chart treats your current hours as a five-day week.'],
    };
  },
});
