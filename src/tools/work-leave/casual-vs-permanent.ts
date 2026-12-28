import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';
import { HOLIDAYS_A_YEAR } from '../../lib/work-leave';

export default defineTool({
  slug: 'casual-vs-permanent',
  category: 'work-leave',
  title: 'Casual vs permanent pay',
  summary: 'Compare a casual rate with a permanent one after paid leave, public holidays and sick days, and find the break-even rate.',
  keywords: ['casual vs permanent pay nz', 'casual loading calculator', 'casual hourly rate 8%', 'is casual better than permanent'],
  inputs: {
    permanent: { type: 'number', label: 'Permanent hourly rate', default: 30, min: 1, max: 1_000, prefix: '$' },
    casual: { type: 'number', label: 'Casual hourly rate', default: 33, min: 1, max: 1_000, prefix: '$' },
    includes: { type: 'select', label: 'The casual rate', options: { no: 'Has 8% holiday pay added on top', yes: 'Already includes 8% holiday pay' }, default: 'no' },
    hours: { type: 'number', label: 'Hours in a normal week', default: 40, min: 1, max: 80, suffix: 'hours' },
    leave: { type: 'number', label: 'Paid annual leave in the permanent job', default: 4, min: 4, max: 10, suffix: 'weeks' },
    sick: { type: 'number', label: 'Sick days you usually take', default: 5, min: 0, max: 20, suffix: 'days' },
  },
  how: [
    `A permanent job pays 260 days a year (52 weeks of 5 days) but you work fewer: annual leave, ${HOLIDAYS_A_YEAR} public holidays and your usual sick days come off. Spreading the pay over days worked gives the real value of an hour.`,
    'A casual is paid for hours worked plus 8% holiday pay. This assumes the casual job offers the same work days, that no holidays fall on shifts, and that no paid sick leave is earned.',
    'It puts no price on job security, regular hours or notice, which casual work usually lacks.',
  ],
  sources: ['employment-leave'],
  run({ permanent, casual, includes, hours, leave, sick }) {
    const worked = 260 - leave * 5 - HOLIDAYS_A_YEAR - sick;
    const permanentValue = (permanent * 260) / worked;
    const casualValue = includes === 'yes' ? casual : casual * 1.08;
    const yearly = ((casualValue - permanentValue) * worked * hours) / 5;
    return {
      results: [
        { label: 'Break-even casual rate, before the 8%', value: money(permanentValue / 1.08) },
        { label: 'Permanent pay for each hour worked', value: money(permanentValue) },
        { label: 'Casual pay for each hour worked', value: money(casualValue) },
        { label: 'Casual compared with permanent', value: `${money(Math.abs(yearly), 0)} a year ${yearly < 0 ? 'less' : 'more'}` },
        { label: 'Days worked a year', value: num(worked) },
      ],
    };
  },
});
