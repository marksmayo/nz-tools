import { money } from '../../lib/format';
import { dollars, duration, interestOver, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-switch-bank',
  category: 'mortgages',
  title: 'Switching banks break-even calculator',
  summary: 'Weigh up legal fees, break fees and cashback against a lower rate to see how long switching banks takes to pay off.',
  keywords: ['switch mortgage bank nz', 'refinance mortgage calculator', 'cost of changing banks', 'refinancing break even'],
  inputs: {
    loan: dollars('Loan balance', 500_000, { min: 1 }),
    years: wholeYears('Years left', 25),
    current: yearlyRate('Rate if you stay', 5.29),
    offer: yearlyRate('Rate at the new bank', 4.99),
    legal: dollars('Legal fees', 1_200, { help: 'An estimate to replace. Ask a lawyer or conveyancer for a refinancing quote.' }),
    breakFee: dollars('Break fee', 0),
    clawback: dollars('Old cashback you must repay', 1_500),
    cashback: dollars('Cashback from the new bank', 2_000),
    horizon: wholeYears('Look ahead', 3, { max: 10 }),
  },
  how: [
    'The upfront cost is legal fees, break fee and any old cashback you must repay, less the new bank’s cashback.',
    'Each month we compare the interest you would have paid at both rates over the same remaining term. Break-even is the first month the saved interest covers the upfront cost.',
  ],
  run({ loan, years, current, offer, legal, breakFee, clawback, cashback, horizon }) {
    if (horizon > years) throw new ToolError('Look ahead no further than the years left on the loan.');
    const upfront = legal + breakFee + clawback - cashback;
    const saved = (k: number) => interestOver(loan, current / 1200, years * 12, k) - interestOver(loan, offer / 1200, years * 12, k);
    const months = Array.from({ length: horizon * 12 }, (_, i) => i + 1);
    const even = months.find((k) => saved(k) >= upfront);
    const net = saved(horizon * 12) - upfront;
    const lost = months.find((k) => saved(k) < upfront);
    const breakEven = upfront <= 0 ? (net < 0 ? `Ahead at first, worse off after ${duration(lost!)}` : 'Straight away') : even === undefined ? `Not within ${horizon * 12} months` : duration(even);
    return {
      results: [
        { label: 'After the period you are', value: `${money(Math.abs(net), 0)} ${net >= 0 ? 'better off' : 'worse off'}` },
        { label: 'Time to break even', value: breakEven },
        upfront >= 0 ? { label: 'Upfront cost', value: money(upfront, 0) } : { label: 'Upfront gain', value: money(-upfront, 0) },
        { label: 'Interest saved over the period', value: money(saved(horizon * 12), 0) },
      ],
      charts: [{
        type: 'line', title: 'Net position by month since switching', labels: ['0', ...months.filter((k) => k % 3 === 0).map(String)], xLabel: 'Months', format: 'money',
        series: [{ name: 'Net position', values: [-upfront, ...months.filter((k) => k % 3 === 0).map((k) => saved(k) - upfront)] }],
      }],
    };
  },
});
