import { futureValue } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { ageField, periodsToReach, yearLabels } from '../../lib/kiwisaver-retirement';
import { duration, wholeUp } from '../../lib/tax-pay';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'retire-early-calculator',
  category: 'kiwisaver-retirement',
  title: 'Early retirement (FIRE) calculator',
  summary: 'Work out the age your investments could cover your spending, and the amount you need to stop work early.',
  keywords: ['fire calculator nz', 'retire early nz', 'financial independence calculator', 'when can i retire nz'],
  inputs: {
    age: ageField,
    invested: { type: 'number', label: 'Invested now', default: 100_000, min: 0, max: 1_000_000_000, prefix: '$', help: 'Money you can reach before 65. KiwiSaver is locked in, so leave it out.' },
    income: { type: 'number', label: 'Household take-home pay', default: 85_000, min: 1, max: 100_000_000, prefix: '$', suffix: 'a year' },
    spending: { type: 'number', label: 'Household spending', default: 50_000, min: 1, max: 100_000_000, prefix: '$', suffix: 'a year', help: 'The rest of your pay is counted as invested.' },
    ret: { type: 'number', label: 'Return after inflation, fees and tax', default: 3.5, min: 0.1, max: 15, suffix: '% a year', help: 'An assumption.' },
    withdrawal: { type: 'number', label: 'Withdrawal rate once retired', default: 4, min: 1, max: 10, suffix: '%', help: 'A lower rate is safer for a long retirement.' },
  },
  how: [
    'Your target is yearly spending divided by the withdrawal rate. At 4% that is 25 times your spending. The tool counts the years until your savings and returns reach it, in today’s dollars.',
    'The 4% guide was built for 30-year retirements, so people stopping in their 40s or 50s often use 3% to 3.5%. NZ Super and KiwiSaver from 65 are not counted, which gives you some margin.',
    'Larger holdings of overseas shares can bring foreign investment fund tax. A financial adviser can check the whole plan.',
  ],
  sources: ['sorted'],
  run({ age, invested, income, spending, ret, withdrawal }) {
    const saving = income - spending;
    if (saving < 0) throw new ToolError('Spending is higher than take-home pay, so there is nothing left to invest. Lower the spending.');
    const target = (spending * 100) / withdrawal;
    const years = periodsToReach(target, invested, saving, ret / 100);
    if (years > 60) throw new ToolError('At this rate it takes more than 60 years. Try saving more or spending less.');
    const whole = wholeUp(years);
    const labels = yearLabels(Math.max(1, whole), age);
    return {
      results: [
        { label: 'Age you could stop work', value: String(age + whole) },
        { label: 'Time to go', value: years === 0 ? 'You are there now' : duration(wholeUp(years * 12)) },
        { label: 'Amount you need', value: money(target, 0) },
        { label: 'Invested each year', value: money(saving, 0) },
        { label: 'Savings rate', value: pct((saving / income) * 100, 1) },
        { label: 'Progress so far', value: pct(Math.min(100, (invested / target) * 100), 1) },
      ],
      charts: [{
        type: 'line', title: 'Investments and target, in today’s dollars', labels, xLabel: 'Age', format: 'money',
        series: [{ name: 'Investments', values: labels.map((_, y) => futureValue(invested, saving, ret / 100, y)) }, { name: 'Target', values: labels.map(() => target) }],
      }],
    };
  },
});
