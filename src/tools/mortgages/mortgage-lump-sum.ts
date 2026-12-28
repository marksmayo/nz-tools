import { amortise, balanceAfter, payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, duration, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-lump-sum',
  category: 'mortgages',
  title: 'Lump sum off the mortgage calculator',
  summary: 'See the interest and time saved by putting a bonus, inheritance or savings onto your mortgage as a one-off payment.',
  keywords: ['lump sum mortgage payment nz', 'one off mortgage payment', 'pay lump sum off home loan', 'inheritance on mortgage'],
  inputs: {
    loan: dollars('Loan balance today', 500_000, { min: 1 }),
    rate: yearlyRate('Interest rate', 5.5),
    years: wholeYears('Years left', 25),
    lump: dollars('Lump sum', 20_000, { min: 1 }),
    after: wholeYears('Paid how many years from now', 0, { min: 0, help: 'Use 0 for a payment today, or the year your fixed rate ends.' }),
    then: { type: 'select', label: 'After the lump sum', options: { keep: 'Keep repayments the same', lower: 'Lower repayments, same end date' }, default: 'keep' },
  },
  how: [
    'The lump sum comes straight off the balance. Every later repayment then has less interest to cover.',
    'Keeping repayments the same finishes the loan early and saves the most. Lowering them helps your budget now but saves less interest.',
    'Paying a lump sum off a fixed loan can trigger an early repayment charge. Many people wait until the fixed rate ends.',
  ],
  run({ loan, rate, years, lump, after, then }) {
    const r = rate / 1200;
    const n = years * 12;
    const k = after * 12;
    const pay = payment(loan, r, n);
    const atLump = after < years ? balanceAfter(loan, r, pay, k) : 0;
    if (lump >= atLump) {
      throw new ToolError(`The lump sum needs to be less than the balance at that point, which is ${money(atLump, 0)}.`);
    }
    const newPay = then === 'keep' ? pay : payment(atLump - lump, r, n - k);
    const before = amortise(atLump, r, pay);
    const later = amortise(atLump - lump, r, newPay);
    return {
      results: [
        { label: 'Interest saved', value: money(before.interest - later.interest, 0) },
        { label: 'Time saved', value: duration(before.periods - later.periods) },
        { label: 'Monthly repayment afterwards', value: money(newPay) },
        { label: 'Balance after the lump sum', value: money(atLump - lump, 0) },
      ],
    };
  },
});
