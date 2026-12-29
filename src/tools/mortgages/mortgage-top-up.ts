import { payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-top-up',
  category: 'mortgages',
  title: 'Mortgage top-up vs personal loan',
  summary: 'Putting a car or renovation on the mortgage? See its true cost over the years compared with a personal loan.',
  keywords: ['mortgage top up nz', 'add car to mortgage', 'top up vs personal loan', 'borrow against house for renovation'],
  inputs: {
    amount: dollars('Amount to borrow', 30_000, { min: 1 }),
    rate: yearlyRate('Mortgage rate', 5.5),
    years: wholeYears('Years left on the mortgage', 25),
    fee: dollars('Top-up fees', 0),
    loanRate: yearlyRate('Personal or car loan rate', 12.9),
    loanYears: wholeYears('Personal or car loan term', 5, { max: 10 }),
    loanFee: dollars('Personal loan fees', 250, { help: 'An estimate to replace with the fee on your quote.' }),
  },
  how: [
    'A mortgage has a lower rate, but spreading a car over 25 years means paying interest for 25 years. The third option takes the top-up and pays it off as fast as the personal loan, which gets the low rate and the short term.',
    'All repayments are monthly table loans, with fees added to the cost and not to the loan.',
  ],
  run({ amount, rate, years, fee, loanRate, loanYears, loanFee }) {
    const option = (name: string, r: number, y: number, fees: number) => {
      const pay = payment(amount, r / 1200, y * 12);
      return { name, y, pay, cost: pay * y * 12 - amount + fees };
    };
    const slow = option('Top-up over the mortgage term', rate, years, fee);
    const personal = option('Personal loan', loanRate, loanYears, loanFee);
    const fast = option('Top-up paid off at personal loan speed', rate, loanYears, fee);
    return {
      results: [
        { label: 'Cost on the mortgage', value: money(slow.cost, 0) },
        { label: 'Cost as a personal loan', value: money(personal.cost, 0) },
        { label: 'Cost if you pay the top-up off fast', value: money(fast.cost, 0) },
        { label: 'Repayment to do that', value: `${money(fast.pay)} a month` },
      ],
      tables: [{
        caption: 'Interest and fees by option', head: ['Option', 'Monthly', 'Years', 'Interest and fees', 'Total paid'],
        rows: [slow, personal, fast].map((o) => [o.name, money(o.pay), String(o.y), money(o.cost, 0), money(o.cost + amount, 0)]),
      }],
    };
  },
});
