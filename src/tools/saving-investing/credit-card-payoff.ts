import { amortise } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, span } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

const LIMIT = 1200;

export default defineTool({
  slug: 'credit-card-payoff',
  category: 'saving-investing',
  title: 'Credit card payoff calculator',
  summary: 'See how long a credit card will take to clear at your payment, the interest you will pay and how minimum payments compare.',
  keywords: ['credit card repayment calculator nz', 'pay off credit card', 'credit card interest calculator', 'minimum payment credit card'],
  inputs: {
    balance: dollars('Card balance', 5000, { min: 1, max: 1_000_000 }),
    rate: percent('Interest rate', 20.95, { suffix: '% a year', help: 'An example. Your statement shows the real one.' }),
    pay: dollars('You will pay', 250, { min: 1, suffix: 'a month' }),
    minPct: percent('Minimum payment', 3, { min: 0.1, suffix: '% of balance', help: 'Typical minimums are a small share of the balance. Check your card.' }),
    minAmount: dollars('Or at least', 10, { min: 1, max: 1000, suffix: 'a month' }),
  },
  how: [
    'Each month a twelfth of the yearly rate is added to what you owe, then your payment comes off. We assume you stop spending on the card.',
    'The minimum payment shrinks as the balance falls, which is why paying only the minimum takes so long. We use the larger of the percentage and the dollar minimum.',
    'Annual card fees, late fees and balance transfer deals are not included.',
  ],
  sources: ['sorted'],
  run({ balance, rate, pay, minPct, minAmount }) {
    const r = rate / 1200;
    if (pay <= balance * r) {
      throw new ToolError(`Pay more than ${money(balance * r)} a month. That is just the first month’s interest.`);
    }
    const plan = amortise(balance, r, pay);
    let owing = balance;
    let interest = 0;
    let month = 0;
    while (owing > 0.005 && month < LIMIT) {
      const charge = owing * r;
      interest += charge;
      owing += charge;
      owing = Math.max(0, owing - Math.max(minAmount, (owing * minPct) / 100));
      month++;
    }
    const never = owing > 0.005;
    return {
      results: [
        { label: 'Time to clear the card', value: span(plan.periods) },
        { label: 'Interest you will pay', value: money(plan.interest) },
        { label: 'Total paid', value: money(balance + plan.interest) },
        { label: 'Paying only the minimum takes', value: never ? 'More than 100 years' : span(month) },
        { label: 'Interest on minimum payments', value: !never ? money(interest) : owing > balance ? 'Keeps growing' : `More than ${money(interest, 0)}` },
      ],
    };
  },
});
