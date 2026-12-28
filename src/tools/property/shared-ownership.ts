import { payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, wholeYears, yearlyRate } from '../../lib/mortgages';
import { grow } from '../../lib/property';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'shared-ownership',
  category: 'property',
  title: 'Shared ownership calculator',
  summary: 'Work out weekly costs when you buy part of a home with a shared ownership partner, and the price to buy the rest later.',
  keywords: ['shared ownership nz', 'shared equity calculator', 'part buy part rent nz', 'progressive home ownership'],
  inputs: {
    price: dollars('Full price of the home', 700_000, { min: 1 }),
    share: percent('Share you buy', 70, { min: 1, max: 99 }),
    deposit: dollars('Your deposit', 50_000),
    rate: yearlyRate('Mortgage rate', 5.5),
    years: wholeYears('Loan term', 30),
    charge: yearlyRate('Yearly charge on the partner’s share', 0, { max: 20, help: 'Some schemes charge rent or an equity fee. Others charge nothing. Check your offer.' }),
    after: wholeYears('Buy the rest after', 10),
    growth: yearlyRate('House price growth', 3, { min: -10, help: 'Your guess. You usually buy the rest at its value on the day.' }),
  },
  how: [
    'You take out a mortgage for your share less your deposit. If the scheme charges for the part it owns, that is a percentage of the partner’s share each year.',
    'To buy the partner out later you normally pay their percentage of what the home is worth by then, not what it cost at the start.',
    'You usually pay all the rates, insurance and upkeep even though you own only part. Schemes have their own rules on income, buying out and selling, so get legal advice before signing.',
  ],
  run({ price, share, deposit, rate, years, charge, after, growth }) {
    const mine = (price * share) / 100;
    if (deposit >= mine) throw new ToolError(`Your deposit already covers your share of ${money(mine, 0)}. Choose a bigger share or a smaller deposit.`);
    const weekly = (loan: number) => payment(loan, rate / 5200, years * 52);
    const partner = price - mine;
    const rent = (partner * charge) / 5200;
    const mortgage = weekly(mine - deposit);
    const buyout = grow(partner, growth, after);
    return {
      results: [
        { label: 'Weekly cost', value: money(mortgage + rent) },
        { label: 'Your mortgage', value: money(mine - deposit, 0) },
        { label: 'Weekly mortgage repayment', value: money(mortgage) },
        { label: 'Weekly charge to the partner', value: money(rent) },
        { label: 'Weekly repayment if you bought it all', value: money(weekly(price - deposit)) },
        { label: 'Cost to buy the rest later', value: money(buyout, 0) },
        { label: 'Partner’s share today', value: money(partner, 0) },
      ],
    };
  },
});
