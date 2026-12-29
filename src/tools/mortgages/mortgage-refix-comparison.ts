import { FREQUENCY, payment, PER_YEAR } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, interestOver, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-refix-comparison',
  category: 'mortgages',
  title: 'Mortgage refix comparison',
  summary: 'Your fixed rate is ending: see how the new rate changes your repayment and what it costs over the next fixed term.',
  keywords: ['refix mortgage nz', 'mortgage refixing calculator', 'fixed rate ending', 'refixing home loan'],
  inputs: {
    loan: dollars('Balance at refix', 450_000, { min: 1 }),
    years: wholeYears('Years left on the loan', 25),
    current: yearlyRate('Current rate', 5.99),
    offer: yearlyRate('New rate', 4.99, { help: 'Use the rate your bank has offered you.' }),
    term: wholeYears('New fixed term', 2, { max: 5 }),
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'fortnightly' },
  },
  how: [
    'Both columns start with today’s balance and the years left on your loan. The repayment is recalculated at each rate, and interest is added up for the length of the new fixed term.',
    'If your new repayment is lower, keeping it at the old amount puts the difference onto the loan and shortens it.',
  ],
  run({ loan, years, current, offer, term, frequency }) {
    if (term > years) throw new ToolError('The new fixed term cannot be longer than the years left on the loan.');
    const perYear = PER_YEAR[frequency];
    const at = (rate: number) => {
      const r = rate / 100 / perYear;
      return { rate, pay: payment(loan, r, years * perYear), interest: interestOver(loan, r, years * perYear, term * perYear) };
    };
    const old = at(current);
    const next = at(offer);
    const change = next.pay - old.pay;
    return {
      results: [
        { label: `New ${frequency} repayment`, value: money(next.pay) },
        { label: 'Change per repayment', value: `${money(Math.abs(change))} ${change > 0 ? 'more' : 'less'}` },
        { label: 'Interest over the new term', value: money(next.interest, 0) },
        { label: 'Interest at the old rate', value: money(old.interest, 0) },
        { label: 'Difference in repayments a year', value: money(Math.abs(change) * perYear, 0) },
      ],
      tables: [{
        caption: 'Side by side', head: ['Item', 'Current rate', 'New rate'],
        rows: [
          ['Rate', pct(old.rate), pct(next.rate)],
          ['Repayment', money(old.pay), money(next.pay)],
          ['Interest over the term', money(old.interest, 0), money(next.interest, 0)],
        ],
      }],
    };
  },
});
