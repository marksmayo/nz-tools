import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'public-holiday-pay',
  category: 'work-leave',
  title: 'Public holiday pay calculator',
  summary: 'Find out what you should be paid for a public holiday, worked or not, and whether you also earn a day in lieu.',
  keywords: ['public holiday pay nz', 'time and a half calculator', 'day in lieu', 'working on a public holiday'],
  inputs: {
    rate: { type: 'number', label: 'Hourly rate', default: 28, min: 0, max: 1_000, prefix: '$' },
    hours: { type: 'number', label: 'Hours you worked on the holiday', default: 6, min: 0, max: 24, suffix: 'hours', help: 'Enter 0 if you had the day off.' },
    usual: { type: 'number', label: 'Hours you would normally work that day', default: 8, min: 0, max: 24, suffix: 'hours' },
    otherwise: { type: 'checkbox', label: 'It is a day I would usually work', default: true },
  },
  how: [
    'If you work on a public holiday you must get at least time and a half for the hours you work. If it is a day you would otherwise have worked, you also get a whole paid day off later (an alternative holiday, or day in lieu), even if you only worked part of the day.',
    'If you have the day off and it is a day you would usually work, you are paid your normal day. If it is not a usual work day, there is no pay.',
    'Your agreement can be more generous. If your rate already includes penal rates, the law compares it with time and a half of your ordinary rate. On-call and part-shift cases have extra rules.',
  ],
  sources: ['public-holidays', 'employment-leave'],
  run({ rate, hours, usual, otherwise }) {
    const normal = otherwise ? rate * usual : 0;
    const lieu = hours > 0 && otherwise;
    const pay = hours > 0 ? rate * 1.5 * hours : normal;
    return {
      results: [
        { label: 'Pay for the day before tax', value: money(pay) },
        { label: 'Day in lieu', value: lieu ? 'Yes, one whole day' : 'No' },
        { label: 'Value of the day in lieu', value: money(lieu ? normal : 0) },
        { label: 'Extra compared with a normal day', value: money(pay + (lieu ? normal : 0) - normal) },
      ],
    };
  },
});
