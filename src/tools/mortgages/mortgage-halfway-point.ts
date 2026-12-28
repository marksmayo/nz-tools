import { amortise, payment } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { byYear, dollars, duration, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-halfway-point',
  category: 'mortgages',
  title: 'When is half my mortgage paid off?',
  summary: 'Find the month your balance drops to half, and the month your repayments start going mostly on principal, not interest.',
  keywords: ['half mortgage paid off', 'principal vs interest over time', 'mortgage amortisation nz', 'when do i pay more principal than interest'],
  inputs: {
    loan: dollars('Original loan', 600_000, { min: 1 }),
    rate: yearlyRate('Interest rate', 5.5),
    years: wholeYears('Loan term', 30),
  },
  how: [
    'On a table loan the repayment stays the same, but early on most of it is interest. As the balance falls, the interest share shrinks and more goes on the loan itself.',
    'We step through the loan month by month to find when principal first makes up more than half of a repayment, and when the balance first reaches half of what you borrowed.',
  ],
  run({ loan, rate, years }) {
    const r = rate / 1200;
    const pay = payment(loan, r, years * 12);
    const { balances, interest } = amortise(loan, r, pay);
    const half = balances.findIndex((b) => b <= loan / 2 + 0.005);
    const crossover = balances.findIndex((b) => b * r < pay / 2) + 1;
    const paidByHalf = pay * half - (loan - balances[half]);
    const ends = byYear(balances, 12, years);
    const principal = ends.slice(1).map((b, i) => ends[i] - b);
    return {
      results: [
        { label: 'Balance reaches half after', value: duration(half) },
        { label: 'Repayments become mostly principal from', value: `Month ${crossover} (year ${Math.ceil(crossover / 12)})` },
        { label: 'Interest paid by the halfway point', value: money(paidByHalf, 0) },
        { label: 'Share of the term used to get halfway', value: pct((half / (years * 12)) * 100, 0) },
        { label: 'Total interest over the loan', value: money(interest, 0) },
      ],
      charts: [{
        type: 'stacked', title: 'Where each year’s repayments go', labels: principal.map((_, i) => String(i + 1)), xLabel: 'Year', format: 'money',
        series: [
          { name: 'Principal', values: principal },
          { name: 'Interest', values: principal.map((p) => Math.max(0, pay * 12 - p)) },
        ],
      }],
    };
  },
});
