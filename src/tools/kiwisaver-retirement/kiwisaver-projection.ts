import { money } from '../../lib/format';
import {
  ageField, balanceField, contributionField, employerField, growthField, inflationField, project, returnField, salaryField, yearLabels,
} from '../../lib/kiwisaver-retirement';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-projection',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver balance projector',
  summary: 'Project your KiwiSaver balance at 65 from your salary, contributions, employer and government money, with a chart.',
  keywords: ['kiwisaver calculator', 'kiwisaver projection', 'how much kiwisaver at 65', 'kiwisaver balance calculator nz'],
  inputs: {
    age: ageField, balance: balanceField, salary: salaryField, own: contributionField, employer: employerField,
    ret: returnField, growth: growthField, inflation: inflationField,
  },
  how: [
    'Contributions go in monthly and grow at the return you choose. Pay rises once a year. The employer contribution is counted after tax (ESCT).',
    'The government adds 25 cents for each dollar you put in, up to $260.72 a year, while your income is $180,000 or less.',
    'Minimum employee and employer rates are set to rise to 4% from 1 April 2028. That rise is not built in, so change the rates to see its effect. Markets go up and down, so treat the result as a guide and not a promise.',
  ],
  sources: ['ird-kiwisaver', 'ird-kiwisaver-government', 'ird-esct', 'fma-kiwisaver-projections'],
  run({ age, balance, salary, own, employer, ret, growth, inflation }) {
    const years = 65 - age;
    const p = project({ balance, salary, years, own: Number(own) / 100, employer: employer / 100, growth: growth / 100, ret: ret / 100 });
    const today = (n: number, y: number) => n / (1 + inflation / 100) ** y;
    return {
      results: [
        { label: 'Balance at 65', value: money(p.end, 0) },
        { label: 'In today’s dollars', value: money(today(p.end, years), 0) },
        { label: 'You put in', value: money(p.own, 0) },
        { label: 'Employer puts in after tax', value: money(p.employer, 0) },
        { label: 'Government puts in', value: money(p.govt, 0) },
        { label: 'Investment returns', value: money(p.end - balance - p.own - p.employer - p.govt, 0) },
      ],
      charts: [{
        type: 'line', title: 'KiwiSaver balance by age', labels: yearLabels(years, age), xLabel: 'Age', format: 'money',
        series: [{ name: 'Balance', values: p.balances }, { name: 'In today’s dollars', values: p.balances.map(today) }],
      }],
    };
  },
});
