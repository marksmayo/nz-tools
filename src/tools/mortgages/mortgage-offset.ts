import { payment } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { byYear, dollars, duration, simulate, wholeYears, yearLabels, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-offset',
  category: 'mortgages',
  title: 'Offset mortgage savings calculator',
  summary: 'See the interest and time saved when linked savings are offset against your home loan instead of earning interest.',
  keywords: ['offset mortgage nz', 'offset home loan calculator', 'savings against mortgage', 'offset account'],
  inputs: {
    loan: dollars('Offset loan', 300_000, { min: 1 }),
    rate: yearlyRate('Offset loan rate', 6.4, { help: 'Offset loans are usually on a floating rate, which is often higher than fixed.' }),
    years: wholeYears('Years left', 25),
    savings: dollars('Linked savings', 30_000, { help: 'The balance you expect to keep there on average.' }),
    tax: { type: 'select', label: 'Your tax rate on interest', options: { '10.5': '10.5%', '17.5': '17.5%', '30.0': '30%', '33.0': '33%', '39.0': '39%' }, default: '30.0' },
  },
  how: [
    'You are charged interest only on the loan less your linked savings. Repayments stay the same, so the interest you avoid pays the loan down faster.',
    'Your savings earn nothing while offset, but you pay no tax on interest you never receive. The matching rate shows what a savings account would need to pay, before tax, to leave you just as well off.',
  ],
  sources: ['ird-tax-rates'],
  run({ loan, rate, years, savings, tax }) {
    const r = rate / 1200;
    const pay = payment(loan, r, years * 12);
    const plain = simulate(loan, r, () => pay);
    const offset = simulate(loan, r, () => pay, savings);
    return {
      results: [
        { label: 'Interest saved', value: money(plain.interest - offset.interest, 0) },
        { label: 'Time saved', value: duration(plain.periods - offset.periods) },
        { label: 'Interest saved in the first month', value: money(Math.min(savings, loan) * r) },
        { label: 'Savings rate needed to match', value: pct(rate / (1 - Number(tax) / 100)) },
        { label: 'Monthly repayment', value: money(pay) },
      ],
      charts: [{
        type: 'line', title: 'Loan balance', labels: yearLabels(years), xLabel: 'Years', format: 'money',
        series: [
          { name: 'No offset', values: byYear(plain.balances, 12, years) },
          { name: 'With offset', values: byYear(offset.balances, 12, years) },
        ],
      }],
    };
  },
});
