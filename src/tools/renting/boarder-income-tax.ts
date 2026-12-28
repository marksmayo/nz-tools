import { money, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'boarder-income-tax',
  category: 'renting',
  title: 'Boarder income: do I pay tax?',
  summary: 'Check whether board from boarders or homestay students is under the Inland Revenue standard cost, so there is no tax to pay.',
  keywords: ['boarder income tax nz', 'homestay income tax', 'ird standard cost boarders', 'do i pay tax on boarders'],
  inputs: {
    boarders: { type: 'number', label: 'Boarders', default: 1, min: 1, max: 4, integer: true, help: 'With 5 or more you must work out actual costs instead.' },
    board: { type: 'number', label: 'Board each pays', default: 280, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    weeks: { type: 'number', label: 'Weeks boarding in the year', default: 40, min: 1, max: 52 },
    cost: { type: 'number', label: 'Standard cost per boarder', default: 245, min: 0, max: 10_000, prefix: '$', suffix: 'a week', help: 'The rate for 1 April 2025 to 31 March 2026. Inland Revenue usually sets each rate in May after the tax year ends.' },
    rate: { type: 'select', label: 'Your top tax rate', options: { '10.5': '10.5%', '17.5': '17.5%', '30.0': '30%', '33.0': '33%', '39.0': '39%' }, default: '30.0' },
  },
  how: [
    'Under the standard-cost method, board up to the weekly standard cost for each boarder is not taxed. Only the amount above it is income, and you cannot claim other expenses against it.',
    'You can choose to use your actual costs instead if they are higher. This does not cover flatmates, short stays or people renting out a separate property. Ask Inland Revenue or a tax agent if you are unsure.',
  ],
  sources: ['ird-boarder', 'ird-tax-rates'],
  run({ boarders, board, weeks, cost, rate }) {
    const received = boarders * board * weeks;
    const standard = boarders * cost * weeks;
    const taxable = Math.max(0, received - standard);
    const tax = (taxable * Number(rate)) / 100;
    return {
      results: [
        { label: 'Do you pay tax?', value: taxable > 0 ? 'Yes, on part of it' : 'No tax to pay' },
        { label: 'Board received', value: money(received, 0) },
        { label: 'Standard cost', value: money(standard, 0) },
        { label: 'Taxable income', value: money(taxable, 0) },
        { label: 'Estimated tax', value: money(tax) },
        { label: 'Weekly board with no tax', value: `${money(boarders * cost, 0)} for ${plural(boarders, 'boarder')}` },
      ],
    };
  },
});
