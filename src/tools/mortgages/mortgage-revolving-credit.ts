import { amortise, periodsToRepay } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, duration, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

/** 100 years of months. */
const LONGEST = 1200;

export default defineTool({
  slug: 'mortgage-revolving-credit',
  category: 'mortgages',
  title: 'Revolving credit mortgage calculator',
  summary: 'See whether running your pay through a revolving credit home loan beats putting the same money on a fixed loan.',
  keywords: ['revolving credit mortgage nz', 'revolving credit calculator', 'revolving credit vs fixed', 'pay into mortgage account'],
  inputs: {
    limit: dollars('Revolving credit balance', 40_000, { min: 1 }),
    rate: yearlyRate('Revolving credit rate', 6.5),
    fixed: yearlyRate('Fixed rate you would pay instead', 4.99),
    pay: dollars('Take-home pay going in', 8_000, { suffix: 'a month' }),
    spend: dollars('Spending coming out', 6_800, { suffix: 'a month', help: 'Include repayments on your other home loans.' }),
    style: { type: 'select', label: 'You spend', options: { even: 'Evenly through the month', card: 'On a credit card, cleared at month end' }, default: 'even' },
  },
  how: [
    'Your pay lands at the start of each month and cuts the balance straight away. Spending then builds it back up, either evenly or in one card payment at the end. Interest is charged on the average balance for the month.',
    'The comparison puts the same monthly surplus on a fixed loan as a single end-of-month repayment, with your pay sitting in an account that earns nothing.',
    'This only works if you spend less than you earn and leave the surplus alone. Account fees are not included.',
  ],
  run({ limit, rate, fixed, pay, spend, style }) {
    const r = rate / 1200;
    const surplus = pay - spend;
    const drawn = style === 'even' ? spend / 2 : 0;
    const interestOn = (balance: number) => Math.max(0, balance - pay + drawn) * r;
    if (surplus <= interestOn(limit)) {
      throw new ToolError('Your pay needs to cover your spending and the interest, or the balance never falls. Lower the spending or the balance.');
    }
    let balance = limit;
    let interest = 0;
    let months = 0;
    while (balance > 0) {
      const i = interestOn(balance);
      interest += i;
      balance += i - surplus;
      months++;
    }
    // A small surplus can clear the revolving credit, where your pay cuts the interest, but not the fixed loan.
    const clears = periodsToRepay(limit, fixed / 1200, surplus) <= LONGEST;
    const other = clears ? amortise(limit, fixed / 1200, surplus).interest : Infinity;
    const gain = other - interest;
    return {
      results: [
        { label: 'Better option', value: gain >= 0 ? 'Revolving credit' : 'Fixed loan' },
        { label: 'Better by', value: clears ? money(Math.abs(gain), 0) : 'The fixed loan would take over 100 years' },
        { label: 'Revolving credit interest', value: money(interest, 0) },
        { label: 'Fixed loan interest', value: clears ? money(other, 0) : 'Never cleared at this surplus' },
        { label: 'Time to clear the revolving credit', value: duration(months) },
        { label: 'Monthly surplus', value: money(surplus, 0) },
      ],
    };
  },
});
