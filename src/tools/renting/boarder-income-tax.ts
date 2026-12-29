import { money, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'boarder-income-tax',
  category: 'renting',
  title: 'Boarder income: do I pay tax?',
  summary: 'Check whether board from boarders or homestay students is under the Inland Revenue standard costs, so there is no tax to pay.',
  keywords: ['boarder income tax nz', 'homestay income tax', 'ird standard cost boarders', 'do i pay tax on boarders'],
  inputs: {
    boarders: { type: 'number', label: 'Boarders', default: 1, min: 1, max: 4, integer: true, help: 'With 5 or more you must work out actual costs instead.' },
    board: { type: 'number', label: 'Board each pays', default: 280, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    weeks: { type: 'number', label: 'Weeks boarding in the year', default: 40, min: 1, max: 52 },
    people: { type: 'number', label: 'People living in the home', default: 3, min: 2, max: 30, integer: true, help: 'Count everyone, boarders included.' },
    home: { type: 'select', label: 'Your home', options: { own: 'I own it', rent: 'I rent it' }, default: 'own' },
    price: { type: 'number', label: 'What you paid for the home', default: 600_000, min: 0, max: 50_000_000, prefix: '$', showIf: { field: 'home', in: ['own'] } },
    rent: { type: 'number', label: 'Rent you pay', default: 600, min: 0, max: 10_000, prefix: '$', suffix: 'a week', showIf: { field: 'home', in: ['rent'] } },
    supplement: { type: 'number', label: 'Accommodation Supplement you get', default: 0, min: 0, max: 100_000, prefix: '$', suffix: 'a year' },
    transport: { type: 'number', label: 'Transport standard cost', default: 0, min: 0, max: 100_000, prefix: '$', suffix: 'a year', help: 'Only for logged trips made mainly for your boarders: $1.20 a km for petrol, $1.30 for diesel, $0.90 for petrol hybrid or $1.22 for electric, up to 14,000 km.' },
    cost: { type: 'number', label: 'Weekly standard cost per boarder', default: 245, min: 0, max: 10_000, prefix: '$', suffix: 'a week', help: 'The rate for 1 April 2025 to 31 March 2026. Inland Revenue usually sets each rate in May after the tax year ends.' },
    rate: { type: 'select', label: 'Your top tax rate', options: { '10.5': '10.5%', '17.5': '17.5%', '30.0': '30%', '33.0': '33%', '39.0': '39%' }, default: '30.0' },
  },
  how: [
    'Under the standard-cost method you take off three costs: a weekly amount for each boarder (food, power, internet), a share of your housing costs, and any logged transport. Only board above the total is income. You cannot claim other expenses as well.',
    'Housing cost = (4% of what you paid for the home, or your yearly rent, less any Accommodation Supplement) x boarders / people in the home x weeks / 52. This is the formula in Inland Revenue’s IR1255 worksheet. It assumes every boarder stays the same number of weeks.',
    'You can use your actual costs instead if they are higher. This does not cover flatmates, short stays, homes held in a trust or people renting out a separate property. Ask Inland Revenue or a tax agent if you are unsure.',
  ],
  sources: ['ird-boarder', 'ird-boarder-worksheet', 'ird-tax-rates'],
  run({ boarders, board, weeks, people, home, price, rent, supplement, transport, cost, rate }) {
    if (people <= boarders) throw new ToolError('Count yourself as well as the boarders in the people living in the home.');
    const received = boarders * board * weeks;
    const weekly = boarders * cost * weeks;
    const yearly = Math.max(0, (home === 'own' ? price * 0.04 : rent * 52) - supplement);
    const housing = yearly * (boarders / people) * (weeks / 52);
    const standard = weekly + housing + transport;
    const taxable = Math.max(0, received - standard);
    return {
      results: [
        { label: 'Do you pay tax?', value: taxable > 0 ? 'Yes, on part of it' : 'No tax to pay' },
        { label: 'Board received', value: money(received, 0) },
        { label: 'Standard costs in total', value: money(standard, 0) },
        { label: 'Taxable income', value: money(taxable, 0) },
        { label: 'Estimated tax', value: money((taxable * Number(rate)) / 100) },
        { label: 'Weekly board with no tax', value: `${money(standard / weeks, 0)} for ${plural(boarders, 'boarder')}` },
      ],
      tables: [{ caption: 'Your standard costs', head: ['Cost', 'Amount'], rows: [['Weekly cost', money(weekly)], ['Housing', money(housing)], ['Transport', money(transport)]] }],
      notes: taxable > 0 ? ['Include the taxable income in your tax return.'] : [],
    };
  },
});
