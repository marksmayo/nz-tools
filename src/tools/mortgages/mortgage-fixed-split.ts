import { FREQUENCY, payment, PER_YEAR } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-fixed-split',
  category: 'mortgages',
  title: 'Split mortgage planner',
  summary: 'Split your home loan across up to three fixed or floating rates and see the blended rate and combined repayment.',
  keywords: ['split mortgage nz', 'split home loan fixed floating', 'blended mortgage rate', 'mortgage tranches'],
  inputs: {
    amount1: dollars('First split', 300_000, { min: 1 }),
    rate1: yearlyRate('First rate', 4.99),
    amount2: dollars('Second split', 200_000),
    rate2: yearlyRate('Second rate', 5.29),
    amount3: dollars('Third split', 50_000, { help: 'Use 0 if you only need two.' }),
    rate3: yearlyRate('Third rate', 6.4),
    years: wholeYears('Loan term', 30),
    frequency: { type: 'select', label: 'Repayments', options: FREQUENCY, default: 'monthly' },
  },
  how: [
    'The blended rate is the average of your rates weighted by how much sits on each. Each split is then repaid as its own table loan over the same term.',
    'Splitting spreads your refix dates, so you are never fully exposed to rates on one day. The rates shown are examples, so replace them with your own offers.',
  ],
  run(v) {
    const perYear = PER_YEAR[v.frequency];
    const splits = ([[v.amount1, v.rate1], [v.amount2, v.rate2], [v.amount3, v.rate3]] as const)
      .map(([amount, rate], i) => ({
        name: `Split ${i + 1}`, amount, rate, pay: payment(amount, rate / 100 / perYear, v.years * perYear),
      }))
      .filter((s) => s.amount > 0);
    const sum = (f: (s: (typeof splits)[number]) => number) => splits.reduce((t, s) => t + f(s), 0);
    const total = sum((s) => s.amount);
    return {
      results: [
        { label: 'Blended rate', value: pct(sum((s) => s.amount * s.rate) / total) },
        { label: `Combined ${v.frequency} repayment`, value: money(sum((s) => s.pay)) },
        { label: 'Total borrowed', value: money(total, 0) },
        { label: 'Extra a year if every rate rises 1%', value: money(total / 100, 0) },
      ],
      tables: [{
        caption: 'Each split', head: ['Part', 'Amount', 'Share', 'Rate', 'Repayment'],
        rows: splits.map((s) => [s.name, money(s.amount, 0), pct((s.amount / total) * 100, 1), pct(s.rate), money(s.pay)]),
      }],
      notes: ['The 1% figure is the extra interest in the first year, before any change to the balance.'],
    };
  },
});
