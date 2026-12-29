import { money, pct } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { kiwisaverField, loanField, payOptions, salaryField } from '../../lib/tax-pay';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'pay-rise-calculator',
  category: 'tax-pay',
  title: 'Pay rise after tax',
  summary: 'See what a pay rise is worth in the hand each week, and whether it beats inflation.',
  keywords: ['pay rise calculator nz', 'salary increase after tax', 'raise calculator', 'pay rise vs inflation'],
  inputs: {
    salary: { ...salaryField, label: 'Current salary before tax' },
    type: { type: 'select', label: 'I know the', options: { percent: 'Rise as a percentage', salary: 'New salary' }, default: 'percent' },
    percent: { type: 'number', label: 'Pay rise', default: 4, min: 0.1, max: 500, suffix: '%', showIf: { field: 'type', in: ['percent'] } },
    newSalary: { type: 'number', label: 'New salary before tax', default: 80_000, min: 1, max: 10_000_000, prefix: '$', showIf: { field: 'type', in: ['salary'] } },
    inflation: { type: 'number', label: 'Inflation since your last rise', default: 3, min: 0, max: 50, suffix: '%', help: 'An estimate. Stats NZ publishes the latest consumers price index.' },
    kiwisaver: kiwisaverField,
    loan: loanField,
  },
  how: [
    'Take-home pay is worked out on the old and new salary with the same 2026/27 tax, ACC, KiwiSaver and student loan settings. The difference is what the rise adds.',
    'The figure after inflation divides your new take-home pay by the price rise, then compares it with your old pay. A negative number means your pay buys less than before.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-student-loan', 'ird-kiwisaver'],
  run({ salary, type, percent, newSalary, inflation, kiwisaver, loan }) {
    const after = type === 'percent' ? salary * (1 + percent / 100) : newSalary;
    if (after <= salary) throw new ToolError('Enter a new salary higher than your current salary.');
    const options = payOptions(kiwisaver, loan);
    const a = takeHome(salary, options);
    const b = takeHome(after, options);
    const extra = b.net - a.net;
    return {
      results: [
        { label: 'Extra take-home a week', value: money(extra / 52) },
        { label: 'Extra take-home a year', value: money(extra) },
        { label: 'Rise before tax', value: `${money(after - salary)} (${pct((after / salary - 1) * 100)})` },
        { label: 'Share of the rise you keep', value: pct((extra / (after - salary)) * 100, 1) },
        { label: 'Real change after inflation, a year', value: money(b.net / (1 + inflation / 100) - a.net) },
        { label: 'Rise needed to match inflation', value: money((salary * inflation) / 100) },
      ],
      tables: [{
        caption: 'Before and after, per year',
        head: ['Item', 'Now', 'After the rise'],
        rows: [
          ['Pay before tax', money(a.gross), money(b.gross)],
          ['Income tax and ACC', money(a.tax + a.acc), money(b.tax + b.acc)],
          ['KiwiSaver', money(a.kiwisaver), money(b.kiwisaver)],
          ['Student loan', money(a.studentLoan), money(b.studentLoan)],
          ['Take-home pay', money(a.net), money(b.net)],
        ],
      }],
      notes: ['Matching inflation before tax still leaves you slightly behind after tax, because tax brackets do not move with prices.'],
    };
  },
});
