import { RATES } from '../../data/rates';
import { AVERAGE_WORK_LEVY } from '../../lib/business';
import { money, pct } from '../../lib/format';
import { incomeTax, studentLoan } from '../../lib/tax';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'sole-trader-tax',
  category: 'business',
  title: 'Sole trader tax calculator',
  summary: 'Estimate a year of income tax, ACC levies and student loan on your self-employed profit, and what is left to live on.',
  keywords: ['sole trader tax calculator nz', 'self employed tax', 'self employed acc levies', 'tax for contractors nz'],
  inputs: {
    income: { type: 'number', label: 'Business income for the year', default: 95_000, min: 0, max: 100_000_000, prefix: '$', help: 'Leave GST out if you are registered.' },
    expenses: { type: 'number', label: 'Business expenses you can claim', default: 15_000, min: 0, max: 100_000_000, prefix: '$' },
    levy: { type: 'number', label: 'ACC work levies per $100', default: AVERAGE_WORK_LEVY, min: 0, max: 20, prefix: '$', help: 'Average work levy of $0.69 plus $0.08 Working Safer levy, 2026/27. Yours depends on your industry.' },
    fullTime: { type: 'checkbox', label: 'I work 30 hours a week or more in the business', default: true },
    loan: { type: 'checkbox', label: 'I have a student loan', default: false },
  },
  how: [
    'Income tax uses the 2026/27 personal rates on your profit, as if it is your only income. If you also have a job, use the tax set-aside calculator.',
    'ACC charges a 1.75% earners’ levy and work levies that vary by industry. For full-time self-employed people they are worked out on at least $50,501, and never on more than $156,641.',
    'This is an estimate, not a tax return. It leaves out tax credits, provisional tax interest and the deduction you can claim for work levies.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'acc-levies', 'ird-student-loan'],
  run({ income, expenses, levy, fullTime, loan }) {
    const profit = income - expenses;
    if (profit <= 0) throw new ToolError('There is no profit to tax. Enter income higher than your expenses, or ask an accountant about using the loss.');
    const { minSelfEmployed, maxEarnings, earnersLevy } = RATES.acc;
    const liable = Math.min(maxEarnings, fullTime ? Math.max(profit, minSelfEmployed) : profit);
    const parts = [
      ['Income tax', incomeTax(profit)], ['ACC earners’ levy', liable * earnersLevy], ['ACC work levies', (liable * levy) / 100],
      ['Student loan', loan ? studentLoan(profit) : 0],
    ] as const;
    const total = parts.reduce((t, [, v]) => t + v, 0);
    return {
      results: [
        { label: 'Tax and levies for the year', value: money(total, 0) },
        { label: 'Share of profit', value: pct((total / profit) * 100, 1) },
        { label: 'Left for you', value: money(profit - total, 0) },
        { label: 'Put aside each month', value: money(total / 12, 0) },
        { label: 'Profit', value: money(profit, 0) },
      ],
      tables: [{ caption: 'What makes up the total', head: ['Part', 'A year'], rows: parts.map(([name, v]) => [name, money(v)]) }],
    };
  },
});
