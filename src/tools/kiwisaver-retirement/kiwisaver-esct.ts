import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { salaryField } from '../../lib/kiwisaver-retirement';
import { employerContribution } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-esct',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver employer contribution after tax (ESCT)',
  summary: 'See how much of your employer’s KiwiSaver contribution reaches your account once ESCT is taken off.',
  keywords: ['esct calculator', 'esct rates', 'employer kiwisaver contribution tax', 'why is my employer kiwisaver less than 3.5%'],
  inputs: {
    salary: { ...salaryField, min: 1, label: 'Salary before tax this year' },
    last: { ...salaryField, label: 'Salary before tax last tax year', help: 'Sets the rate if you worked for this employer all of last tax year. If not, use what you expect to earn this year.' },
    employer: { type: 'number', label: 'Employer contribution', default: 3.5, min: 0.1, max: 30, suffix: '%', help: 'The minimum is 3.5% from 1 April 2026.' },
  },
  how: [
    'Employer contributions are taxed before they go into KiwiSaver. This is called employer superannuation contribution tax (ESCT). It is one flat rate on the whole contribution, not a set of brackets.',
    'The rate comes from your salary plus employer contributions before tax. Employers usually use last tax year’s figures. The tool estimates last year’s contributions at the same percentage.',
  ],
  sources: ['ird-esct', 'ird-kiwisaver'],
  run({ salary, last, employer }) {
    const c = employerContribution(salary, employer / 100, last);
    return {
      results: [
        { label: 'Reaches your account a year', value: money(c.net) },
        { label: 'ESCT rate', value: pct(c.taxRate * 100) },
        { label: 'Employer pays before tax', value: money(c.gross) },
        { label: 'ESCT taken', value: money(c.tax) },
        { label: 'Reaches your account a fortnight', value: money(c.net / 26) },
        { label: 'Real share of your salary', value: pct((c.net / salary) * 100) },
      ],
      tables: [{
        caption: 'ESCT rates from 1 April 2025',
        head: ['Salary plus employer contributions', 'Rate'],
        rows: RATES.esct.map((b, i) => [
          Number.isFinite(b.upTo) ? `Up to ${money(b.upTo, 0)}` : `Over ${money(RATES.esct[i - 1].upTo, 0)}`, pct(b.rate * 100),
        ]),
      }],
    };
  },
});
