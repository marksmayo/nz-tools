import { money } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { kiwisaverField, payOptions } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'two-income-household-pay',
  category: 'tax-pay',
  title: 'Two-income household take-home pay',
  summary: 'Add up take-home pay for a couple, and compare it with one person earning the same total.',
  keywords: ['household income calculator nz', 'two income take home pay', 'couple combined salary after tax', 'single income vs two incomes'],
  inputs: {
    a: { type: 'number', label: 'First salary before tax', default: 80_000, min: 0, max: 10_000_000, prefix: '$', suffix: 'a year' },
    loanA: { type: 'checkbox', label: 'First person has a student loan', default: false },
    b: { type: 'number', label: 'Second salary before tax', default: 55_000, min: 0, max: 10_000_000, prefix: '$', suffix: 'a year' },
    loanB: { type: 'checkbox', label: 'Second person has a student loan', default: false },
    kiwisaver: { ...kiwisaverField, label: 'KiwiSaver contribution, both people' },
  },
  how: [
    'New Zealand taxes people, not households. Two people each use the lower brackets, so a couple on two incomes pays less tax than one person earning the same total.',
    'Both people are taxed on code M at 2026/27 rates, with the ACC levy, KiwiSaver and any student loan taken off. The one-earner comparison covers income tax and the ACC levy only.',
    'Working for Families, FamilyBoost, childcare costs and other tax credits are left out.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-student-loan', 'ird-kiwisaver'],
  run({ a, loanA, b, loanB, kiwisaver }) {
    const one = takeHome(a, payOptions(kiwisaver, loanA));
    const two = takeHome(b, payOptions(kiwisaver, loanB));
    const solo = takeHome(a + b);
    const net = one.net + two.net;
    const row = (name: string, key: keyof typeof one) => [name, money(one[key]), money(two[key]), money(one[key] + two[key])];
    return {
      results: [
        { label: 'Household take-home a fortnight', value: money(net / 26) },
        { label: 'Household take-home a week', value: money(net / 52) },
        { label: 'Household take-home a year', value: money(net) },
        { label: 'First person a fortnight', value: money(one.net / 26) },
        { label: 'Second person a fortnight', value: money(two.net / 26) },
        { label: 'Extra tax if one person earned it all', value: money(solo.tax + solo.acc - one.tax - one.acc - two.tax - two.acc) },
      ],
      tables: [{
        caption: 'Yearly breakdown',
        head: ['Item', 'First', 'Second', 'Household'],
        rows: [
          row('Pay before tax', 'gross'), row('Income tax', 'tax'), row('ACC levy', 'acc'), row('KiwiSaver', 'kiwisaver'),
          row('Student loan', 'studentLoan'), row('Take-home pay', 'net'),
        ],
      }],
    };
  },
});
