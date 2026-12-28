import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';
import { HOLIDAYS_A_YEAR } from '../../lib/work-leave';

export default defineTool({
  slug: 'employee-true-cost',
  category: 'work-leave',
  title: 'True cost of an employee',
  summary: 'See what a hire really costs once KiwiSaver, ACC levies, leave and overheads go on top, per year and per hour worked.',
  keywords: ['true cost of an employee nz', 'cost of hiring staff', 'employer on-costs', 'ACC levy employer KiwiSaver cost'],
  inputs: {
    rate: { type: 'number', label: 'Hourly wage', default: 32, min: 1, max: 1_000, prefix: '$' },
    hours: { type: 'number', label: 'Paid hours a week', default: 40, min: 1, max: 80, suffix: 'hours' },
    kiwisaver: { type: 'number', label: 'Employer KiwiSaver', default: 3.5, min: 0, max: 20, suffix: '%', help: 'The minimum is 3.5% from 1 April 2026.' },
    levy: { type: 'number', label: 'ACC work levies per $100', default: 0.77, min: 0, max: 20, prefix: '$', help: 'Average work levy of $0.69 plus $0.08 Working Safer levy, 2026/27. Building and farming pay more, offices less.' },
    leave: { type: 'number', label: 'Annual leave', default: 4, min: 4, max: 10, suffix: 'weeks' },
    sick: { type: 'number', label: 'Sick days taken', default: 7, min: 0, max: 20, suffix: 'days' },
    other: { type: 'number', label: 'Other costs a year', default: 3_500, min: 0, max: 500_000, prefix: '$', help: 'Training, uniform, vehicle, phone, software and workspace. An estimate to replace.' },
  },
  how: [
    `Wages for 52 weeks already include paid leave, so leave does not add to the yearly bill. It raises the cost of each hour actually worked: 260 days less annual leave, ${HOLIDAYS_A_YEAR} public holidays and sick days.`,
    'Employer KiwiSaver and ACC work levies are added on top of wages. ACC levies stop at the yearly earnings limit. Leave GST out of the other costs if you can claim it back.',
  ],
  sources: ['ird-kiwisaver', 'acc-levies', 'employment-leave'],
  run({ rate, hours, kiwisaver, levy, leave, sick, other }) {
    const wages = rate * hours * 52;
    const ks = (wages * kiwisaver) / 100;
    const acc = (Math.min(wages, RATES.acc.maxEarnings) * levy) / 100;
    const total = wages + ks + acc + other;
    const share = (260 - leave * 5 - HOLIDAYS_A_YEAR - sick) / 260;
    return {
      results: [
        { label: 'Total cost a year', value: money(total, 0) },
        { label: 'Cost for each hour worked', value: money(total / (hours * 52 * share)) },
        { label: 'On top of wages', value: pct((total / wages - 1) * 100, 1) },
        { label: 'Wages', value: money(wages, 0) },
        { label: 'Paid time not worked', value: money(wages * (1 - share), 0) },
      ],
      tables: [{
        caption: 'Yearly cost', head: ['Part', 'Cost'],
        rows: [['Wages, including paid leave', money(wages, 0)], ['Employer KiwiSaver', money(ks, 0)], ['ACC work levies', money(acc, 0)], ['Other costs', money(other, 0)]],
      }],
    };
  },
});
