import { money } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { employerContribution, kiwisaverField, payOptions } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'total-remuneration',
  category: 'tax-pay',
  title: 'Total remuneration to base salary',
  summary: 'Work out your real base salary when a pay offer includes the employer KiwiSaver contribution.',
  keywords: ['total remuneration calculator nz', 'salary inclusive of kiwisaver', 'base salary vs total remuneration', 'package including kiwisaver'],
  inputs: {
    total: { type: 'number', label: 'Total remuneration', default: 90_000, min: 1, max: 10_000_000, prefix: '$', suffix: 'a year' },
    employer: { type: 'number', label: 'Employer KiwiSaver contribution', default: 3.5, min: 0, max: 30, suffix: '%', help: 'The minimum is 3.5% of your base pay from 1 April 2026.' },
    kiwisaver: { ...kiwisaverField, label: 'Your KiwiSaver contribution' },
  },
  how: [
    'The base salary is the total divided by one plus the employer rate, because the employer contribution is a percentage of the base, not of the total.',
    'The employer contribution is taxed (ESCT) before it reaches your KiwiSaver account. Take-home pay uses 2026/27 rates on the base salary with no student loan.',
    'With this kind of deal, the money for the employer contribution comes out of your package. When the minimum rate rises to 4% in April 2028, the base salary can fall unless the total goes up. Check what your employment agreement says.',
  ],
  sources: ['ird-kiwisaver', 'ird-esct', 'ird-tax-rates'],
  run({ total, employer, kiwisaver }) {
    const rate = employer / 100;
    const base = total / (1 + rate);
    const boss = employerContribution(base, rate);
    const options = payOptions(kiwisaver, false);
    const net = takeHome(base, options).net;
    return {
      results: [
        { label: 'Base salary', value: money(base) },
        { label: 'Employer contribution before tax', value: money(boss.gross) },
        { label: 'Employer contribution after tax', value: money(boss.net) },
        { label: 'Take-home a fortnight', value: money(net / 26) },
        { label: 'Less take-home than a salary of the same size', value: `${money((takeHome(total, options).net - net) / 26)} a fortnight` },
        { label: 'Total to ask for to keep this as your base', value: money(total * (1 + rate)) },
      ],
    };
  },
});
