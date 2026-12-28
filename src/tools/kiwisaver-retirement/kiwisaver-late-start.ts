import { money, plural } from '../../lib/format';
import {
  ageField, contributionField, employerField, growthField, inflationField, project, returnField, salaryField, yearLabels,
} from '../../lib/kiwisaver-retirement';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-late-start',
  category: 'kiwisaver-retirement',
  title: 'Cost of waiting to join KiwiSaver',
  summary: 'Compare starting KiwiSaver today with starting in a few years, and see what the delay costs by 65.',
  keywords: ['when to join kiwisaver', 'cost of delaying kiwisaver', 'start kiwisaver late', 'is it too late to join kiwisaver'],
  inputs: {
    age: { ...ageField, default: 25 },
    salary: { ...salaryField, default: 60_000, min: 1 },
    delay: { type: 'number', label: 'Years you would wait', default: 5, min: 1, max: 46, integer: true, suffix: 'years' },
    own: contributionField, employer: employerField, ret: returnField, growth: growthField, inflation: inflationField,
  },
  how: [
    'Both plans start from nothing and use the same pay, contribution rates and returns. The late plan starts on the pay you would have by then.',
    'Early dollars matter most because they have the longest time to grow. You also miss the employer and government contributions in every year you wait.',
  ],
  sources: ['ird-kiwisaver', 'ird-kiwisaver-government', 'ird-esct', 'fma-kiwisaver-projections'],
  run({ age, salary, delay, own, employer, ret, growth, inflation }) {
    const years = 65 - age;
    if (delay >= years) throw new ToolError(`You turn 65 in ${plural(years, 'year')}. Enter a shorter wait.`);
    const base = { balance: 0, own: Number(own) / 100, employer: employer / 100, growth: growth / 100, ret: ret / 100 };
    const now = project({ ...base, salary, years });
    const later = project({ ...base, salary: salary * (1 + growth / 100) ** delay, years: years - delay });
    const real = (1 + inflation / 100) ** years;
    return {
      results: [
        { label: 'Cost of waiting, in today’s dollars', value: money((now.end - later.end) / real, 0) },
        { label: 'Cost of waiting at 65', value: money(now.end - later.end, 0) },
        { label: 'Balance at 65 if you start now', value: money(now.end, 0) },
        { label: 'Balance at 65 if you wait', value: money(later.end, 0) },
        { label: 'What you would keep in your pay by waiting', value: money(now.own - later.own, 0) },
      ],
      charts: [{
        type: 'line', title: 'Start now or wait', labels: yearLabels(years, age), xLabel: 'Age', format: 'money',
        series: [{ name: 'Start now', values: now.balances }, { name: 'Wait', values: [...Array<number>(delay).fill(0), ...later.balances] }],
      }],
    };
  },
});
