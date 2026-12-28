import { payment } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, duration, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-low-equity-margin',
  category: 'mortgages',
  title: 'Low equity margin cost calculator',
  summary: 'Work out what a low equity margin adds to your mortgage, and how long until you reach 80% LVR and can drop it.',
  keywords: ['low equity margin nz', 'low equity premium', '10% deposit mortgage cost', 'low deposit home loan'],
  inputs: {
    value: dollars('Property value', 750_000, { min: 1 }),
    loan: dollars('Loan', 675_000, { min: 1 }),
    rate: yearlyRate('Interest rate before the margin', 5.19),
    margin: yearlyRate('Low equity margin', 0.75, { max: 5, help: 'An estimate to replace. Margins vary by bank and LVR, often from about 0.25% to 1.5%.' }),
    years: wholeYears('Loan term', 30),
    growth: yearlyRate('Growth in property value', 2, { min: -10, help: 'Your guess. Use 0 to count on repayments alone.' }),
  },
  how: [
    'Month by month, we charge the margin on the balance, take off your repayment and grow the property value, until the loan is 80% of the value or less.',
    'Banks do not always remove the margin by themselves. You usually need to ask, and may need a registered valuation. Some lenders charge a one-off fee or premium in place of a margin.',
  ],
  sources: ['rbnz-lending'],
  run({ value, loan, rate, margin, years, growth }) {
    const r = (rate + margin) / 1200;
    const pay = payment(loan, r, years * 12);
    const grow = (1 + growth / 100) ** (1 / 12);
    let balance = loan;
    let worth = value;
    let cost = 0;
    let months = 0;
    while (balance > worth * 0.8) {
      cost += (balance * margin) / 1200;
      balance = balance * (1 + r) - pay;
      worth *= grow;
      months++;
    }
    return {
      results: [
        { label: 'Total cost of the margin', value: money(cost, 0) },
        { label: 'Time until 80% LVR', value: duration(months) },
        { label: 'Margin cost in the first month', value: money(months === 0 ? 0 : (loan * margin) / 1200) },
        { label: 'LVR today', value: pct((loan / value) * 100, 1) },
        { label: 'Extra deposit to avoid the margin', value: money(Math.max(0, loan - value * 0.8), 0) },
      ],
    };
  },
});
