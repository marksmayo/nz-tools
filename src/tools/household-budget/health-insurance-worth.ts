import { money, plural } from '../../lib/format';
import { dollars, percent, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'health-insurance-worth',
  category: 'household-budget',
  title: 'Health insurance vs self-insuring',
  summary: 'See what your health insurance premiums would grow to if you invested them, and when that fund could pay for private surgery.',
  keywords: ['is health insurance worth it nz', 'self insure health', 'health insurance premium increase', 'private surgery cost nz'],
  inputs: {
    premium: dollars('Premium now', 1800, { min: 1, max: 100_000, suffix: 'a year', help: 'An example. Use your own quote.' }),
    rise: percent('Premium goes up by', 8, { max: 30, suffix: '% a year', help: 'An estimate. Premiums rise with age as well as medical costs.' }),
    growth: percent('Return if invested, after tax', 4, { max: 20, suffix: '% a year' }),
    surgery: dollars('Cost of an operation today', 30_000, { min: 1, max: 1_000_000, help: 'An example. A private hospital or specialist can give a price.' }),
    inflation: percent('Operation cost goes up by', 5, { max: 30, suffix: '% a year', help: 'An estimate.' }),
    years: whole('Time', 20, { min: 1, max: 50, suffix: 'years' }),
  },
  how: [
    'At the start of each year the premium you would have paid goes into a fund that earns your return. The premium and the price of the operation both rise every year.',
    'The fund can take many years to cover even one operation, and that gap is the risk you would carry. Insurance pays from the start, but only for what the policy covers.',
    'The public system treats emergencies, ACC covers accidents, and neither depends on insurance. This leaves out excesses, exclusions and more than one claim. If you cancel, new cover may exclude conditions you have by then, so talk to a licensed adviser first.',
  ],
  run({ premium, rise, growth, surgery, inflation, years }) {
    const labels = yearLabels(years);
    const fund = [0];
    let paid = 0;
    for (let y = 0; y < years; y++) {
      const p = premium * (1 + rise / 100) ** y;
      paid += p;
      fund.push((fund[y] + p) * (1 + growth / 100));
    }
    const cost = labels.map((_, y) => surgery * (1 + inflation / 100) ** y);
    const covered = fund.findIndex((f, y) => f >= cost[y]);
    return {
      results: [
        { label: 'Fund if you invest the premiums', value: money(fund[years], 0) },
        { label: 'Premiums over that time', value: money(paid, 0) },
        { label: 'Premium in the last year', value: money(premium * (1 + rise / 100) ** (years - 1), 0) },
        { label: 'Operation cost by then', value: money(cost[years], 0) },
        { label: 'Fund first covers one operation', value: covered < 0 ? `Not within ${plural(years, 'year')}` : `After year ${covered}` },
      ],
      charts: [{
        type: 'line', title: 'Your fund and the price of an operation', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'Fund', values: fund }, { name: 'Operation', values: cost }],
      }],
    };
  },
});
