import { money } from '../../lib/format';
import { ageField, yearLabels } from '../../lib/kiwisaver-retirement';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'retirement-inflation',
  category: 'kiwisaver-retirement',
  title: 'What will today’s budget cost in retirement?',
  summary: 'See what your current weekly budget will cost when you retire, and what today’s savings will really buy.',
  keywords: ['inflation retirement calculator nz', 'future cost of living nz', 'what will $1000 be worth', 'inflation adjusted retirement income'],
  inputs: {
    weekly: { type: 'number', label: 'Budget today', default: 900, min: 1, max: 100_000, prefix: '$', suffix: 'a week' },
    age: { ...ageField, default: 45 },
    retire: { type: 'number', label: 'Retirement age', default: 65, min: 19, max: 80, integer: true, suffix: 'years' },
    until: { type: 'number', label: 'Plan until age', default: 90, min: 81, max: 110, integer: true, suffix: 'years' },
    inflation: { type: 'number', label: 'Inflation', default: 2.5, min: 0, max: 20, suffix: '% a year', help: 'An assumption. The Reserve Bank aims for 1% to 3% a year.' },
  },
  how: [
    'Prices compound: each year’s rise is added on top of the last. The budget is multiplied by one plus inflation for every year until you retire, and then on to the end of your plan.',
    'Retired households can face different price rises from the average, because more of their money goes on rates, insurance, power and health. Try a higher rate to test your plan.',
  ],
  sources: ['rbnz-ocr', 'sorted'],
  run({ weekly, age, retire, until, inflation }) {
    if (retire <= age) throw new ToolError('Retirement age must be higher than your age now.');
    const at = (years: number) => (1 + inflation / 100) ** years;
    const years = retire - age;
    const span = until - age;
    const step = span > 50 ? 2 : 1;
    const ages = yearLabels(span, age).filter((_, i) => i % step === 0);
    return {
      results: [
        { label: 'Weekly budget when you retire', value: money(weekly * at(years)) },
        { label: 'Yearly budget when you retire', value: money(weekly * at(years) * 52, 0) },
        { label: 'Weekly budget at the end of your plan', value: money(weekly * at(span)) },
        { label: 'What $1,000 today will buy when you retire', value: money(1000 / at(years)) },
      ],
      charts: [{
        type: 'line', title: 'The same weekly budget over time', labels: ages, xLabel: 'Age', format: 'money',
        series: [{ name: 'Weekly cost', values: ages.map((a) => weekly * at(Number(a) - age)) }],
      }],
    };
  },
});
