import { money, pct } from '../../lib/format';
import { dollars, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-break-fee',
  category: 'mortgages',
  title: 'Mortgage break fee estimator',
  summary: 'Estimate the cost of breaking a fixed rate early and check whether the lower rate would save more than the fee.',
  keywords: ['mortgage break fee nz', 'break fixed mortgage', 'early repayment charge', 'cost to break fixed rate home loan'],
  inputs: {
    loan: dollars('Fixed loan balance', 400_000, { min: 1 }),
    months: { type: 'number', label: 'Time left on the fixed rate', default: 14, min: 1, max: 120, integer: true, suffix: 'months' },
    fixed: yearlyRate('Your fixed rate', 6.29),
    offer: yearlyRate('Rate you would move to', 4.99),
    wholesaleThen: yearlyRate('Wholesale rate when you fixed', 4.6, { help: 'An estimate to replace. Ask your bank for the swap rate it used on the day you fixed.' }),
    wholesaleNow: yearlyRate('Wholesale rate now, for the time left', 3.4, { help: 'An estimate to replace. Your bank can tell you this too.' }),
    admin: dollars('Bank administration fee', 0),
  },
  how: [
    'Banks charge for the money they lose when wholesale rates have fallen since you fixed. A rough version is balance x fall in the wholesale rate x years left. If wholesale rates have risen, the charge is usually nil apart from any administration fee.',
    'The saving test compares that with the interest you would save at the new rate over the same months.',
    'Each bank uses its own formula, allowing for repayments and discounting, so this can be well out. Ask your bank for the exact fee, which can change daily, before you decide.',
  ],
  run({ loan, months, fixed, offer, wholesaleThen, wholesaleNow, admin }) {
    const perPoint = (loan / 100) * (months / 12);
    const fee = Math.max(0, wholesaleThen - wholesaleNow) * perPoint + admin;
    const saving = (fixed - offer) * perPoint;
    const even = fixed - fee / perPoint;
    return {
      results: [
        { label: 'Estimated break fee', value: money(fee, 0) },
        { label: 'Interest saved by moving', value: money(saving, 0) },
        { label: 'Better or worse off', value: `${money(Math.abs(saving - fee), 0)} ${saving >= fee ? 'better off' : 'worse off'}` },
        { label: 'New rate needed to break even', value: even > 0 ? pct(even) : 'No rate is low enough' },
      ],
      notes: ['The balance is treated as flat for the months left, so both the fee and the saving are slightly high.'],
    };
  },
});
