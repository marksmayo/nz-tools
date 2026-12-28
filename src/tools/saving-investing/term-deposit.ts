import { money, pct } from '../../lib/format';
import { dollars, percent, RWT, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'term-deposit',
  category: 'saving-investing',
  title: 'Term deposit calculator',
  summary: 'Work out the interest on a New Zealand term deposit, the resident withholding tax taken out and what you get at maturity.',
  keywords: ['term deposit calculator nz', 'term deposit interest after tax', 'rwt on interest', 'term deposit returns'],
  inputs: {
    amount: dollars('Amount to deposit', 10_000, { min: 1 }),
    rate: percent('Interest rate', 4, { max: 30, suffix: '% a year', help: 'An example rate. Use the one your bank quotes.' }),
    months: whole('Term', 12, { min: 1, max: 60, suffix: 'months' }),
    paid: {
      type: 'select', label: 'Interest is', default: 'end',
      options: { end: 'Paid out, or paid once at maturity', '3m': 'Added to the deposit every quarter', '1m': 'Added to the deposit every month' },
    },
    rwt: { type: 'select', label: 'Your RWT rate', options: RWT, default: '30.0', help: 'Should match your income tax rate.' },
  },
  how: [
    'Your bank takes resident withholding tax (RWT) out of each interest payment and sends it to Inland Revenue. The income bands beside each rate are the 2026/27 tax bands.',
    'If interest is added to the deposit, only the after-tax part goes back in, and that then earns interest too. Any part quarter at the end earns simple interest.',
    'Months are treated as equal twelfths of a year. Banks count actual days, so expect small differences. Breaking a deposit early usually means less interest.',
  ],
  sources: ['ird-rwt', 'ird-tax-rates'],
  run({ amount, rate, months, paid, rwt }) {
    const tax = Number(rwt) / 100;
    const perMonth = (rate / 100 / 12) * (1 - tax);
    const step = { end: months, '3m': 3, '1m': 1 }[paid];
    const balance = amount * (1 + perMonth * step) ** Math.floor(months / step) * (1 + perMonth * (months % step));
    const net = balance - amount;
    const gross = net / (1 - tax);
    return {
      results: [
        { label: 'Interest after tax', value: money(net) },
        { label: 'Interest before tax', value: money(gross) },
        { label: 'RWT taken out', value: money(gross - net) },
        { label: 'Deposit plus interest', value: money(balance) },
        { label: 'After-tax rate', value: `${pct(rate * (1 - tax))} a year` },
      ],
    };
  },
});
