import { FREQUENCY, PER_YEAR } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'household-budget-planner',
  category: 'household-budget',
  title: 'Household budget planner',
  summary: 'Put your income next to your spending by category and see what is left over each payday and each year, with a chart.',
  keywords: ['budget planner nz', 'household budget calculator', 'weekly budget template', 'budget calculator nz'],
  inputs: {
    period: { type: 'select', label: 'All amounts are', options: FREQUENCY, default: 'fortnightly' },
    income: dollars('Take-home pay', 3200, { min: 1 }),
    other: dollars('Other income', 0, { help: 'Working for Families, benefits, board, child support.' }),
    housing: dollars('Rent, mortgage and rates', 1200),
    food: dollars('Groceries', 500),
    utilities: dollars('Power, water, internet and phones', 230),
    transport: dollars('Transport', 260),
    insurance: dollars('Insurance and health', 180),
    kids: dollars('Kids, school and childcare', 100),
    debt: dollars('Debt repayments', 100),
    fun: dollars('Eating out, fun and everything else', 350),
    savings: dollars('Savings', 150),
  },
  how: [
    'Enter every amount for the same period as your pay. Turn a monthly bill into a fortnightly one with x 12 / 26, or a weekly one with x 12 / 52.',
    'Left over = all income less all spending and savings. The example figures are only there to show how it works.',
    'Bank statements for the last three months are the best guide to what you really spend.',
  ],
  sources: ['sorted'],
  run({ period, income, other, housing, food, utilities, transport, insurance, kids, debt, fun, savings }) {
    const total = income + other;
    const parts: [string, number][] = [
      ['Housing', housing], ['Groceries', food], ['Utilities', utilities], ['Transport', transport], ['Insurance', insurance],
      ['Kids', kids], ['Debt', debt], ['Fun and other', fun], ['Savings', savings],
    ];
    const out = parts.reduce((t, [, v]) => t + v, 0);
    const left = total - out;
    const share = (v: number) => pct((v / total) * 100, 1);
    return {
      results: [
        { label: left >= 0 ? 'Left over' : 'Short by', value: money(Math.abs(left)) },
        { label: 'Total income', value: money(total) },
        { label: 'Total going out', value: money(out) },
        { label: 'Over a year', value: money(left * PER_YEAR[period], 0) },
        { label: 'Housing share of income', value: share(housing) },
        { label: 'Savings share of income', value: share(savings) },
      ],
      tables: [{ caption: `${FREQUENCY[period]} budget`, head: ['Category', 'Amount', 'Share of income'], rows: parts.map(([n, v]) => [n, money(v), share(v)]) }],
      charts: [{ type: 'bar', title: 'Where the money goes', labels: parts.map(([n]) => n), format: 'money', series: [{ name: 'Amount', values: parts.map(([, v]) => v) }] }],
    };
  },
});
