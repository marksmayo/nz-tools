import { money } from '../../lib/format';
import { WEEKS } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rent-conversion',
  category: 'renting',
  title: 'Weekly to monthly rent converter',
  summary: 'Convert rent between weekly, fortnightly, monthly and yearly amounts, and see why four weeks is not a month.',
  keywords: ['weekly rent to monthly', 'rent per month calculator nz', 'convert weekly rent', 'calendar month rent'],
  inputs: {
    amount: { type: 'number', label: 'Rent', default: 600, min: 0, max: 1_000_000, prefix: '$' },
    period: { type: 'select', label: 'Paid', options: { week: 'Weekly', fortnight: 'Fortnightly', month: 'Monthly', year: 'Yearly' }, default: 'week' },
    basis: { type: 'select', label: 'Year length', options: { days: '365 days (exact)', weeks: '52 weeks (rounded)' }, default: 'days' },
  },
  how: [
    'A 365 day year has 52 weeks and one day, so the exact monthly rent is the weekly rent x 365 / 7 / 12. Some people use 52 weeks, which leaves out a day of rent.',
    'Check your tenancy agreement for the amount and payment day that apply to you.',
  ],
  run({ amount, period, basis }) {
    const weeks = basis === 'days' ? WEEKS : 52;
    const per = { week: 1, fortnight: 2, month: weeks / 12, year: weeks };
    const weekly = amount / per[period];
    return {
      results: [
        { label: 'Monthly rent', value: money(weekly * per.month) },
        { label: 'Weekly rent', value: money(weekly) },
        { label: 'Fortnightly rent', value: money(weekly * 2) },
        { label: 'Yearly rent', value: money(weekly * weeks) },
        { label: 'Daily rent', value: money(weekly / 7) },
        { label: 'Short each month if you pay four weeks', value: money(weekly * (per.month - 4)) },
      ],
    };
  },
});
