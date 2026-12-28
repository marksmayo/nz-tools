import { sum } from '../../lib/family-benefits';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'cost-of-raising-child',
  category: 'family-benefits',
  title: 'Cost of raising a child to 18',
  summary: 'Add up food, clothes, childcare, school and housing for one child until they turn 18, with prices rising each year.',
  keywords: ['cost of raising a child nz', 'how much does a child cost', 'cost of having a baby nz', 'raising kids budget'],
  inputs: {
    age: { type: 'number', label: "Child's age now", default: 0, min: 0, max: 17, integer: true, suffix: 'years' },
    everyday: { type: 'number', label: 'Food, clothes and health', default: 95, min: 0, max: 10_000, prefix: '$', suffix: 'a week', help: 'All costs are estimates to replace with your own.' },
    childcare: { type: 'number', label: 'Childcare until age 5', default: 150, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    school: { type: 'number', label: 'School, sport and activities from age 5', default: 40, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    housing: { type: 'number', label: 'Extra housing, power and transport', default: 90, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    inflation: { type: 'number', label: 'Price rises', default: 2, min: 0, max: 20, suffix: '% a year' },
  },
  how: [
    'Each weekly cost is multiplied by 52 for every year of age it applies to, then raised by the inflation rate each year from now.',
    'Lost income while caring for a child is often the biggest cost and is not included. Working for Families, Best Start and other help are not taken off.',
  ],
  run({ age, everyday, childcare, school, housing, inflation }) {
    const ages = Array.from({ length: 18 - age }, (_, i) => age + i);
    const yearly = (weekly: number, from: number, to: number) =>
      ages.map((a, i) => (a >= from && a < to ? weekly * 52 * (1 + inflation / 100) ** i : 0));
    const series = [
      { name: 'Food, clothes and health', values: yearly(everyday, 0, 18) },
      { name: 'Childcare', values: yearly(childcare, 0, 5) },
      { name: 'School and activities', values: yearly(school, 5, 18) },
      { name: 'Housing, power and transport', values: yearly(housing, 0, 18) },
    ];
    const total = sum(series.flatMap((s) => s.values));
    return {
      results: [
        { label: 'Total until 18', value: money(total, 0) },
        { label: 'Average a year', value: money(total / ages.length, 0) },
        { label: 'Cost in the next year', value: money(sum(series.map((s) => s.values[0])), 0) },
      ],
      tables: [{ caption: 'Total by type', head: ['Cost', 'Until 18'], rows: series.map((s) => [s.name, money(sum(s.values), 0)]) }],
      charts: [{ type: 'stacked', title: 'Cost by age', labels: ages.map(String), xLabel: 'Age', format: 'money', series }],
    };
  },
});
