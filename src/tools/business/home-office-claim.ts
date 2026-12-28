import { money, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'home-office-claim',
  category: 'business',
  title: 'Home office claim calculator',
  summary: 'Compare the square metre rate with actual costs for claiming part of your home against self-employed income.',
  keywords: ['home office tax deduction nz', 'square metre rate ird', 'working from home expenses self employed', 'claim rent and power'],
  inputs: {
    office: { type: 'number', label: 'Work area', default: 12, min: 0.1, max: 1_000, suffix: 'm²' },
    home: { type: 'number', label: 'Whole house', default: 120, min: 1, max: 5_000, suffix: 'm²' },
    use: { type: 'number', label: 'Time the area is used for work', default: 100, min: 1, max: 100, suffix: '%', help: 'Use 100 if it is only for the business.' },
    premises: { type: 'number', label: 'Rent, or mortgage interest and rates', default: 28_000, min: 0, max: 1_000_000, prefix: '$', help: 'For the year. Interest only, not repayments.' },
    running: { type: 'number', label: 'Power, internet, insurance and other running costs', default: 6_000, min: 0, max: 1_000_000, prefix: '$', help: 'For the year. Only used for the actual cost method.' },
    rate: { type: 'number', label: 'Inland Revenue square metre rate', default: 57.3, min: 0, max: 500, prefix: '$', help: '$57.30 for the 2025/26 income year. Inland Revenue updates it around the middle of each year.' },
  },
  how: [
    'Square metre method: the work area times Inland Revenue’s rate, which stands in for running costs, plus the work share of rent or mortgage interest and rates.',
    'Actual cost method: the work share of all those costs. You need records for them. The work share is the work area divided by the house, reduced if the space is also used privately.',
    'This is for self-employed people and business owners. Employees cannot claim home office costs against wages. The claim cannot be used if costs are private, and GST and depreciation have their own rules, so check your figures with Inland Revenue or an accountant.',
  ],
  sources: ['ird-home-office'],
  run({ office, home, use, premises, running, rate }) {
    if (office > home) throw new ToolError('The work area cannot be bigger than the whole house.');
    const share = (office / home) * (use / 100);
    const metre = office * (use / 100) * rate + premises * share;
    const actual = (premises + running) * share;
    return {
      results: [
        { label: 'Largest claim for the year', value: money(Math.max(metre, actual)) },
        { label: 'Method that gives it', value: metre >= actual ? 'Square metre rate' : 'Actual costs' },
        { label: 'Square metre rate claim', value: money(metre) },
        { label: 'Actual cost claim', value: money(actual) },
        { label: 'Work share of the house', value: pct(share * 100) },
      ],
    };
  },
});
