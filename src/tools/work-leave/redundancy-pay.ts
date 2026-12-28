import { RATES } from '../../data/rates';
import { money, num, pct } from '../../lib/format';
import { bandRate, incomeTax } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'redundancy-pay',
  category: 'work-leave',
  title: 'Redundancy pay calculator',
  summary: 'Estimate redundancy compensation from the formula in your agreement, and how much is left after lump sum tax.',
  keywords: ['redundancy calculator nz', 'redundancy pay tax', '4 weeks plus 2 weeks redundancy', 'redundancy compensation'],
  inputs: {
    salary: { type: 'number', label: 'Annual pay before tax', default: 78_000, min: 1, max: 5_000_000, prefix: '$' },
    years: { type: 'number', label: 'Years of service', default: 5.5, min: 0, max: 60, suffix: 'years' },
    first: { type: 'number', label: 'Weeks for the first year', default: 4, min: 0, max: 52, suffix: 'weeks', help: 'Four plus two is a common formula, not a legal minimum. Use the one in your agreement.' },
    later: { type: 'number', label: 'Weeks for each later year', default: 2, min: 0, max: 52, suffix: 'weeks' },
    prorata: { type: 'checkbox', label: 'Part years count pro rata', default: true },
    cap: { type: 'number', label: 'Most weeks payable', default: 26, min: 1, max: 520, suffix: 'weeks', help: 'Use a high number if there is no cap.' },
  },
  how: [
    'New Zealand law gives no automatic right to redundancy compensation. What you get depends on your employment agreement or what you negotiate, so check it before relying on this.',
    'The payout is weeks of pay for your service. Your employer taxes it as a lump sum at one flat rate, set by adding it to your annual pay. No ACC earners’ levy is taken from redundancy compensation.',
    'If your income drops afterwards you may get some of that tax back at the end of the tax year. Notice pay, final pay and holiday pay are separate.',
  ],
  sources: ['employment-rights', 'ird-tax-rates'],
  run({ salary, years, first, later, prorata, cap }) {
    const service = prorata ? years : Math.floor(years);
    const weeks = Math.min(cap, first * Math.min(service, 1) + later * Math.max(0, service - 1));
    const gross = (salary / 52) * weeks;
    const rate = bandRate(salary + gross, RATES.incomeTax);
    return {
      results: [
        { label: 'Redundancy pay in the hand', value: money(gross * (1 - rate)) },
        { label: 'Redundancy pay before tax', value: money(gross) },
        { label: 'Weeks of pay', value: num(weeks) },
        { label: 'Lump sum tax', value: `${money(gross * rate)} (${pct(rate * 100, 1)})` },
        { label: 'Tax due if you earn a full year of pay too', value: money(incomeTax(salary + gross) - incomeTax(salary)) },
      ],
    };
  },
});
