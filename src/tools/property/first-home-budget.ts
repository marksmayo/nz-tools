import { payment } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

const KIWISAVER_LEFT = 1_000;

export default defineTool({
  slug: 'first-home-budget',
  category: 'property',
  title: 'Total first-home budget calculator',
  summary: 'Combine KiwiSaver, savings, family help and your home loan to find the highest house price you can afford.',
  keywords: ['first home budget nz', 'kiwisaver first home withdrawal', 'how much house can i afford', 'maximum house price calculator'],
  inputs: {
    loan: dollars('Home loan you can get', 560_000, { help: 'Use your pre-approval, or our borrowing calculator.' }),
    kiwisaver1: dollars('Your KiwiSaver balance', 45_000),
    kiwisaver2: dollars('Partner’s KiwiSaver balance', 35_000),
    savings: dollars('Savings', 40_000),
    gift: dollars('Gift or loan from family', 20_000),
    costs: dollars('Buying costs', 8_000, { help: 'An estimate for legal fees, reports, insurance and moving.' }),
    rate: yearlyRate('Interest rate', 5.5),
    years: wholeYears('Loan term', 30),
  },
  how: [
    `First-home buyers who have been in KiwiSaver for at least three years can usually take out everything except ${money(KIWISAVER_LEFT, 0)}, which has to stay in. Money transferred from Australian super cannot be used.`,
    'We add the withdrawals, savings and family help, take off buying costs, and what is left is your deposit. Deposit plus loan is the most you can pay.',
    'Ask your provider for a withdrawal estimate early, as payments can take weeks. If family help is a loan and not a gift, the bank will count it as debt.',
  ],
  run({ loan, kiwisaver1, kiwisaver2, savings, gift, costs, rate, years }) {
    const withdraw = [kiwisaver1, kiwisaver2].reduce((t, b) => t + Math.max(0, b - KIWISAVER_LEFT), 0);
    const deposit = withdraw + savings + gift - costs;
    if (deposit <= 0) throw new ToolError('Buying costs use up all your cash, so there is no deposit left. Lower the costs or add savings.');
    const price = loan + deposit;
    return {
      results: [
        { label: 'Highest price you can pay', value: money(price, 0) },
        { label: 'Deposit after costs', value: money(deposit, 0) },
        { label: 'Deposit as a share of the price', value: pct((deposit / price) * 100, 1) },
        { label: 'KiwiSaver you can withdraw', value: money(withdraw, 0) },
        { label: 'Fortnightly repayment', value: money(payment(loan, rate / 2600, years * 26)) },
      ],
      notes: deposit / price < 0.2
        ? ['Your deposit is under 20%, so expect tighter bank rules, and possibly a higher rate or a low equity margin.']
        : ['Your deposit is at least 20%, which meets the usual bank requirement.'],
    };
  },
});
