import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { accLevy, incomeTax, marginalRate } from '../../lib/tax';
import { loanField } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'marginal-tax-rate',
  category: 'tax-pay',
  title: 'Marginal and average tax rate',
  summary: 'See the tax rate on your next dollar, your average rate overall, and how much tax each bracket adds.',
  keywords: ['marginal tax rate nz', 'tax brackets nz 2026', 'effective tax rate', 'average tax rate calculator'],
  inputs: {
    income: { type: 'number', label: 'Yearly income before tax', default: 85_000, min: 1, max: 10_000_000, prefix: '$' },
    loan: loanField,
  },
  how: [
    'Each slice of income is taxed at its own rate. Moving into a higher bracket only changes the tax on the dollars above that line, so a pay rise never lowers your take-home pay.',
    "The next-dollar rate with levies adds the 1.75% ACC earners' levy on earnings under $156,641, and 12% for a student loan on earnings over $24,128.",
    'Working for Families, the independent earner tax credit and other support can shrink as you earn more. That is not included here.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-student-loan'],
  run({ income, loan }) {
    const tax = incomeTax(income);
    const levy = income < RATES.acc.maxEarnings ? RATES.acc.earnersLevy : 0;
    const sl = loan && income >= RATES.studentLoan.threshold ? RATES.studentLoan.rate : 0;
    const next = marginalRate(income) + levy + sl;
    const bands = RATES.incomeTax.map(({ upTo, rate }, i) => {
      const from = i === 0 ? 0 : RATES.incomeTax[i - 1].upTo;
      const slice = Math.max(0, Math.min(income, upTo) - from);
      return { name: Number.isFinite(upTo) ? `${money(from, 0)} to ${money(upTo, 0)}` : `Over ${money(from, 0)}`, rate, slice, tax: slice * rate };
    });
    return {
      results: [
        { label: 'Marginal income tax rate', value: pct(marginalRate(income) * 100) },
        { label: 'Average income tax rate', value: pct((tax / income) * 100) },
        { label: 'Income tax for the year', value: money(tax) },
        { label: 'Next-dollar rate with levies and loan', value: pct(next * 100) },
        { label: 'Kept from the next $100', value: money(100 * (1 - next)) },
        { label: 'Average rate including ACC', value: pct(((tax + accLevy(income)) / income) * 100) },
      ],
      tables: [{
        caption: 'Tax by bracket',
        head: ['Bracket', 'Rate', 'Your income in it', 'Tax'],
        rows: bands.map((b) => [b.name, pct(b.rate * 100), money(b.slice), money(b.tax)]),
      }],
      charts: [{
        type: 'bar', title: 'Tax paid in each bracket', labels: bands.map((b) => pct(b.rate * 100)), xLabel: 'Tax bracket', format: 'money',
        series: [{ name: 'Tax', values: bands.map((b) => b.tax) }],
      }],
    };
  },
});
