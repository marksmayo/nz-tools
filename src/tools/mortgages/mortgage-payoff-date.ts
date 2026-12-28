import { addDays, addMonths, longDate } from '../../lib/dates';
import { FREQUENCY, PER_YEAR } from '../../lib/finance';
import { money, num } from '../../lib/format';
import { clearLoan, dollars, duration, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-payoff-date',
  category: 'mortgages',
  title: 'Mortgage-free date calculator',
  summary: 'Enter what you owe and what you pay now to see the date of your last mortgage repayment and the interest still to come.',
  keywords: ['mortgage free date', 'when will i pay off my mortgage', 'mortgage payoff calculator nz', 'years left on mortgage'],
  inputs: {
    loan: dollars('Balance owing', 380_000, { min: 1 }),
    rate: yearlyRate('Interest rate', 5.25),
    pay: dollars('Your repayment', 1_250, { min: 1 }),
    frequency: { type: 'select', label: 'Paid', options: FREQUENCY, default: 'fortnightly' },
    next: { type: 'date', label: 'Next repayment date', default: 'today' },
  },
  how: [
    'We charge interest for one period, take off your repayment, and repeat until nothing is owing. The last repayment is usually smaller.',
    'It assumes a full period of interest before the next repayment, and that the rate and your repayment never change. Run it again each time you refix.',
  ],
  run({ loan, rate, pay, frequency, next }) {
    const perYear = PER_YEAR[frequency];
    const r = rate / 100 / perYear;
    const { periods, interest, balances } = clearLoan(loan, r, pay, perYear);
    const gaps = periods - 1;
    const last = frequency === 'monthly' ? addMonths(next, gaps) : addDays(next, gaps * (frequency === 'weekly' ? 7 : 14));
    return {
      results: [
        { label: 'Mortgage-free date', value: longDate(last) },
        { label: 'Time left', value: duration((periods * 12) / perYear) },
        { label: 'Repayments left', value: num(periods) },
        { label: 'Interest still to pay', value: money(interest, 0) },
        { label: 'Final repayment', value: money(balances[gaps] * (1 + r)) },
      ],
    };
  },
});
