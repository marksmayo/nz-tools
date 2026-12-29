import { payment } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, interestOver, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-cashback',
  category: 'mortgages',
  title: 'Mortgage cashback vs lower rate',
  summary: 'Compare a bank cashback offer with a lower mortgage rate, and see how much cashback you would repay if you left early.',
  keywords: ['mortgage cashback nz', 'cashback vs lower interest rate', 'cashback clawback', 'home loan cash contribution'],
  inputs: {
    loan: dollars('Loan amount', 600_000, { min: 1 }),
    years: wholeYears('Loan term', 30),
    rateA: yearlyRate('Offer A rate', 5.19),
    cashA: dollars('Offer A cashback', 5_400),
    rateB: yearlyRate('Offer B rate', 4.99),
    cashB: dollars('Offer B cashback', 0),
    term: wholeYears('Compare over', 2, { max: 10, help: 'Usually the fixed term, since you can renegotiate after that.' }),
    claw: { type: 'number', label: 'Cashback clawback period', default: 36, min: 1, max: 60, integer: true, suffix: 'months', help: 'Often three or four years. Check your loan offer.' },
    leave: { type: 'number', label: 'If you left after', default: 12, min: 0, max: 480, integer: true, suffix: 'months' },
  },
  how: [
    'For each offer we add up the interest over the period you choose and take off the cashback. The lower net cost wins.',
    'Clawback is worked out evenly over the clawback period: leave a third of the way through and you repay two thirds. Some banks want all of it back, so check the offer letter.',
  ],
  run({ loan, years, rateA, cashA, rateB, cashB, term, claw, leave }) {
    if (term > years) throw new ToolError('The comparison period cannot be longer than the loan term.');
    const offers = ([['Offer A', rateA, cashA], ['Offer B', rateB, cashB]] as const).map(([name, rate, cash]) => {
      const interest = interestOver(loan, rate / 1200, years * 12, term * 12);
      return { name, rate, cash, interest, pay: payment(loan, rate / 1200, years * 12), cost: interest - cash };
    });
    const [best, other] = [...offers].sort((a, b) => a.cost - b.cost);
    const back = Math.max(0, 1 - leave / claw);
    return {
      results: [
        { label: 'Cheaper offer', value: other.cost - best.cost < 0.005 ? 'Both the same' : best.name },
        { label: 'Cheaper by', value: money(other.cost - best.cost, 0) },
        { label: 'Offer A cashback to repay if you leave', value: money(cashA * back, 0) },
        { label: 'Offer B cashback to repay if you leave', value: money(cashB * back, 0) },
      ],
      tables: [{
        caption: 'Offers side by side', head: ['Offer', 'Rate', 'Monthly repayment', 'Interest', 'Cashback', 'Net cost'],
        rows: offers.map((o) => [o.name, pct(o.rate), money(o.pay), money(o.interest, 0), money(o.cash, 0), money(o.cost, 0)]),
      }],
    };
  },
});
