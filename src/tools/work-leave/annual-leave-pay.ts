import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'annual-leave-pay',
  category: 'work-leave',
  title: 'Annual holiday pay calculator',
  summary: 'Check your annual leave pay: the greater of ordinary weekly pay and average weekly earnings under the Holidays Act.',
  keywords: ['holiday pay calculator nz', 'annual leave pay', 'ordinary weekly pay', 'average weekly earnings'],
  inputs: {
    ordinary: { type: 'number', label: 'Ordinary weekly pay', default: 1_200, min: 0, max: 50_000, prefix: '$', help: 'What you usually earn in a week now, before tax, including regular allowances and overtime.' },
    gross: { type: 'number', label: 'Gross earnings in the last 12 months', default: 66_000, min: 0, max: 2_500_000, prefix: '$', help: 'Before tax, to the end of the last pay period. Include overtime, commission and leave already paid.' },
    weeks: { type: 'number', label: 'Weeks those earnings cover', default: 52, min: 1, max: 52, suffix: 'weeks', help: 'Use 52 unless you started less than a year ago or had more than a week of unpaid leave.' },
    leave: { type: 'number', label: 'Leave being taken', default: 1, min: 0.1, max: 12, suffix: 'weeks', help: 'One day of a five day week is 0.2.' },
  },
  how: [
    'Annual holidays are paid at whichever is higher when the leave starts: your ordinary weekly pay, or your average weekly earnings over the last 12 months.',
    'These are the Holidays Act 2003 rules, which apply until the Employment Leave Act 2026 takes over on 6 August 2028.',
    'If your ordinary week cannot be worked out, the law uses an average of the last four weeks instead. Ask your payroll team or Employment New Zealand if your hours vary a lot.',
  ],
  sources: ['employment-leave', 'mbie-leave-act'],
  run({ ordinary, gross, weeks, leave }) {
    const average = gross / weeks;
    return {
      results: [
        { label: 'Holiday pay before tax', value: money(Math.max(ordinary, average) * leave) },
        { label: 'Rate that applies', value: average > ordinary ? 'Average weekly earnings' : 'Ordinary weekly pay' },
        { label: 'Average weekly earnings', value: money(average) },
        { label: 'Gap between the two rates', value: `${money(Math.abs(average - ordinary))} a week` },
      ],
    };
  },
});
