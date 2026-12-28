import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'minimum-wage-annual',
  category: 'work-leave',
  title: 'Minimum wage annual income',
  summary: 'See what the minimum wage adds up to over a year at your hours, before and after tax, with a chart of common hours.',
  keywords: ['minimum wage annual salary nz', 'minimum wage after tax', '40 hours minimum wage', 'minimum wage yearly'],
  inputs: {
    type: { type: 'select', label: 'Minimum wage', options: { adult: 'Adult, $23.95 an hour', startingOut: 'Starting-out, $19.16 an hour', training: 'Training, $19.16 an hour' }, default: 'adult' },
    hours: { type: 'number', label: 'Paid hours a week', default: 40, min: 1, max: 80, suffix: 'hours' },
    weeks: { type: 'number', label: 'Paid weeks a year', default: 52, min: 1, max: 52, suffix: 'weeks', help: 'Paid leave counts. Use fewer for seasonal work.' },
    kiwisaver: { type: 'checkbox', label: 'Take off 3.5% for KiwiSaver', default: true },
  },
  how: [
    'Uses the minimum wage rates from 1 April 2026 and 2026/27 income tax and ACC earners’ levy on the M tax code, with this as your only income.',
    'Benefits, Working for Families and student loan repayments are not included.',
  ],
  sources: ['employment-minimum-wage', 'ird-tax-rates', 'ird-acc', 'ird-kiwisaver'],
  run({ type, hours, weeks, kiwisaver }) {
    const rate = RATES.minimumWage[type];
    const options = { kiwisaver: kiwisaver ? RATES.kiwisaver.minRate : 0 };
    const pay = takeHome(rate * hours * weeks, options);
    const common = [20, 25, 30, 35, 40, 45, 50];
    return {
      results: [
        { label: 'A year before tax', value: money(pay.gross, 0) },
        { label: 'A year in the hand', value: money(pay.net, 0) },
        { label: 'A paid week before tax', value: money(rate * hours) },
        { label: 'A paid week in the hand', value: money(pay.net / weeks) },
        { label: 'Tax and ACC levy', value: money(pay.tax + pay.acc, 0) },
      ],
      charts: [{
        type: 'bar', title: 'Yearly income by weekly hours', labels: common.map(String), xLabel: 'Hours a week', format: 'money',
        series: [
          { name: 'Before tax', values: common.map((h) => rate * h * weeks) },
          { name: 'In the hand', values: common.map((h) => takeHome(rate * h * weeks, options).net) },
        ],
      }],
    };
  },
});
