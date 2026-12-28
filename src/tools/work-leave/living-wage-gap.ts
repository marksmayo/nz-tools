import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'living-wage-gap',
  category: 'work-leave',
  title: 'Living wage gap calculator',
  summary: 'Compare your hourly rate with the New Zealand living wage and see the gap per hour, per year and after tax.',
  keywords: ['living wage nz 2026', 'living wage vs minimum wage', 'living wage calculator', '29.90 living wage'],
  inputs: {
    rate: { type: 'number', label: 'Your hourly rate', default: 25.5, min: 1, max: 500, prefix: '$' },
    living: { type: 'number', label: 'Living wage', default: 29.9, min: 1, max: 500, prefix: '$', help: 'Set at $29.90 from 1 September 2026 to 31 August 2027. Change it when the new rate is announced.' },
    hours: { type: 'number', label: 'Paid hours a week', default: 40, min: 1, max: 80, suffix: 'hours' },
  },
  how: [
    'The living wage is a voluntary rate worked out by Living Wage Aotearoa. Accredited employers must pay it; the legal minimum is lower, at $23.95 an hour for adults.',
    'The after tax figure compares take-home pay on both rates for 52 paid weeks, using 2026/27 income tax and ACC, with no KiwiSaver or student loan.',
  ],
  sources: ['living-wage', 'employment-minimum-wage', 'ird-tax-rates'],
  run({ rate, living, hours }) {
    const gap = Math.max(0, living - rate);
    const yearly = hours * 52;
    return {
      results: [
        { label: 'Gap an hour', value: money(gap) },
        { label: 'Pay rise needed', value: pct((gap / rate) * 100, 1) },
        { label: 'Gap a year before tax', value: money(gap * yearly, 0) },
        { label: 'Gap a year after tax', value: money(takeHome((rate + gap) * yearly).net - takeHome(rate * yearly).net, 0) },
      ],
      charts: [{
        type: 'bar', title: 'Hourly rates compared', labels: ['Minimum wage', 'Your rate', 'Living wage'], format: 'money',
        series: [{ name: 'Hourly rate', values: [RATES.minimumWage.adult, rate, living] }],
      }],
      notes: gap === 0 ? ['Your rate is already at or above the living wage.'] : [],
    };
  },
});
