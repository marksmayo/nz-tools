import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

const PERIODS = { hour: 'An hour', week: 'A week', fortnight: 'A fortnight', month: 'A month', year: 'A year' } as const;
const PER_YEAR = { week: 52, fortnight: 26, month: 12, year: 1 };

export default defineTool({
  slug: 'minimum-wage-check',
  category: 'work-leave',
  title: 'Minimum wage checker',
  summary: 'Check whether your pay meets the minimum wage, including salaries where the extra hours can drag the real rate down.',
  keywords: ['minimum wage nz 2026', 'am I paid minimum wage', 'salary minimum wage check', 'starting out wage'],
  inputs: {
    pay: { type: 'number', label: 'Pay before tax', default: 58_000, min: 0, max: 5_000_000, prefix: '$', help: 'Leave out KiwiSaver paid by your employer and 8% holiday pay.' },
    period: { type: 'select', label: 'That is paid for', options: PERIODS, default: 'year' },
    hours: { type: 'number', label: 'Hours you actually work in a week', default: 48, min: 1, max: 120, suffix: 'hours', help: 'Include unpaid overtime in a normal busy week.' },
    type: { type: 'select', label: 'Minimum wage that applies', options: { adult: 'Adult (16 and over)', startingOut: 'Starting-out worker', training: 'Trainee' }, default: 'adult' },
  },
  how: [
    'From 1 April 2026 the adult minimum wage is $23.95 an hour, and the starting-out and training minimums are $19.16, all before tax.',
    'Salaried staff must also get at least the minimum for every hour worked. The check can be made against a week or fortnight, so a busy patch can fall short even if the yearly average looks fine. A yearly amount is divided by 52 weeks here.',
    'Starting-out and training rates only apply to some workers aged 16 to 19 and some trainees.',
  ],
  sources: ['employment-minimum-wage'],
  run({ pay, period, hours, type }) {
    const rate = period === 'hour' ? pay : (pay * PER_YEAR[period]) / 52 / hours;
    const minimum = RATES.minimumWage[type];
    const gap = Math.max(0, minimum - rate);
    return {
      results: [
        { label: 'Real hourly rate', value: money(rate) },
        { label: 'Verdict', value: gap > 0.004 ? 'Below the minimum wage' : 'Meets the minimum wage' },
        { label: 'Minimum that applies', value: money(minimum) },
        { label: 'Shortfall a week', value: money(gap * hours) },
        { label: 'Weekly pay needed for these hours', value: money(minimum * hours) },
      ],
      notes: gap > 0.004 ? ['Talk to your employer first, then Employment New Zealand on 0800 20 90 20 if it is not fixed. Wage claims can go back up to six years.'] : [],
    };
  },
});
