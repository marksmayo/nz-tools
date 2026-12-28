import { payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { byYear, dollars, duration, simulate, wholeYears, yearLabels, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-flatmate-boost',
  category: 'mortgages',
  title: 'Flatmate or boarder mortgage boost',
  summary: 'See how much sooner you would be mortgage-free by putting a flatmate or boarder’s money straight onto the home loan.',
  keywords: ['flatmate help pay mortgage', 'boarder income mortgage nz', 'rent out a room', 'flatmate income calculator'],
  inputs: {
    loan: dollars('Loan balance', 550_000, { min: 1 }),
    rate: yearlyRate('Interest rate', 5.5),
    years: wholeYears('Years left', 28),
    board: dollars('Rent or board', 230, { suffix: 'a week' }),
    costs: dollars('Extra power, food and tax', 50, { suffix: 'a week', help: 'What having them costs you, including any tax on the income.' }),
    weeks: { type: 'number', label: 'Weeks filled each year', default: 46, min: 1, max: 52, integer: true, suffix: 'weeks' },
    stay: wholeYears('How many years you would do it', 5),
  },
  how: [
    'We take the board less your extra costs, average it over the year, and add it to a weekly mortgage repayment for as long as you have someone in. After that you go back to your normal repayment.',
    'Income from flatmates and boarders can be taxable. The rules differ for flatmates and boarders, so check with Inland Revenue which apply to you. Check your insurance and any fixed-rate limit on extra repayments too.',
  ],
  run({ loan, rate, years, board, costs, weeks, stay }) {
    const extra = ((board - costs) * weeks) / 52;
    if (extra <= 0) throw new ToolError('The board needs to be more than your extra costs, or there is nothing to put on the mortgage.');
    const r = rate / 5200;
    const pay = payment(loan, r, years * 52);
    const base = simulate(loan, r, () => pay);
    const boosted = simulate(loan, r, (week) => (week <= stay * 52 ? pay + extra : pay));
    return {
      results: [
        { label: 'Time saved', value: duration(((base.periods - boosted.periods) * 12) / 52) },
        { label: 'Interest saved', value: money(base.interest - boosted.interest, 0) },
        { label: 'Average extra each week', value: money(extra) },
        { label: 'Extra each year', value: money(extra * 52, 0) },
      ],
      charts: [{
        type: 'line', title: 'Mortgage balance', labels: yearLabels(years), xLabel: 'Years', format: 'money',
        series: [
          { name: 'On your own', values: byYear(base.balances, 52, years) },
          { name: 'With a flatmate', values: byYear(boosted.balances, 52, years) },
        ],
      }],
    };
  },
});
