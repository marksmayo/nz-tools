import { money, num, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'auction-bid-limit',
  category: 'property',
  title: 'Auction bid limit calculator',
  summary: 'Set your walk-away price before auction day, after costs and a safety buffer, and see how many bids you have in you.',
  keywords: ['auction bid limit', 'house auction nz', 'maximum bid calculator', 'buying a house at auction'],
  inputs: {
    loan: dollars('Approved loan', 600_000),
    cash: dollars('Cash and KiwiSaver', 170_000),
    costs: dollars('Buying costs', 7_000, { help: 'Legal fees, reports, insurance and moving.' }),
    repairs: dollars('Repairs you would need to do soon', 10_000),
    buffer: percent('Safety buffer', 2, { max: 50, help: 'Share of your budget to hold back for surprises.' }),
    opening: dollars('Expected opening bid', 650_000),
    step: dollars('Bid steps', 5_000, { min: 100, max: 1_000_000 }),
    due: percent('Deposit due on the day', 10, { help: 'Usually 10% of the winning bid. Check the auction terms.' }),
  },
  how: [
    'Your limit is the loan plus cash, less buying costs, repairs and your buffer. The last bid is the highest step from the opening bid that stays within it.',
    'A winning auction bid is unconditional. Finance, building report, LIM, insurance and legal checks all have to be done before you bid, and your bank should have approved this particular property.',
    'KiwiSaver money may not be available on auction day. Ask your lawyer how you will pay the deposit.',
  ],
  run({ loan, cash, costs, repairs, buffer, opening, step, due }) {
    const limit = (loan + cash) * (1 - buffer / 100) - costs - repairs;
    if (limit < opening) {
      throw new ToolError(`Your limit works out at ${money(Math.max(0, limit), 0)}, which is below the expected opening bid. Lower the opening bid or change your budget.`);
    }
    const steps = Math.floor((limit - opening) / step + 1e-9);
    const last = opening + steps * step;
    const deposit = (last * due) / 100;
    return {
      results: [
        { label: 'Walk-away price', value: money(limit, 0) },
        { label: 'Your last bid', value: money(last, 0) },
        { label: 'Bid steps above the opening bid', value: num(steps) },
        { label: 'Deposit due on the day', value: money(deposit, 0) },
        { label: 'Loan needed at your last bid', value: money(Math.max(0, last + costs + repairs - cash), 0) },
        { label: 'Held back as a buffer', value: `${money(((loan + cash) * buffer) / 100, 0)} (${pct(buffer)})` },
      ],
      notes: deposit > cash ? ['The deposit due on the day is more than your cash. Arrange a smaller deposit with the agent before the auction.'] : [],
    };
  },
});
