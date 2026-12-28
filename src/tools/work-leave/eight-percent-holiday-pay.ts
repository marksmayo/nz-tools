import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'eight-percent-holiday-pay',
  category: 'work-leave',
  title: '8% holiday pay calculator',
  summary: 'Work out pay-as-you-go holiday pay for casual and fixed-term work, or see how much of your rate is really holiday pay.',
  keywords: ['8% holiday pay calculator', 'casual holiday pay nz', 'pay as you go holiday pay', 'holiday pay included in hourly rate'],
  inputs: {
    gross: { type: 'number', label: 'Gross pay', default: 800, min: 0, max: 1_000_000, prefix: '$', help: 'An hourly rate, a week of pay or a whole season.' },
    includes: { type: 'select', label: 'That amount', options: { no: 'Does not include holiday pay', yes: 'Already includes 8% holiday pay' }, default: 'no' },
  },
  how: [
    'Holiday pay is 8% of gross earnings. It can only be paid with regular wages if the work is genuinely casual or the fixed term is under 12 months, you agreed to it in your employment agreement, and it shows as a separate amount on your payslip.',
    'If the amount already includes holiday pay, it is divided by 1.08 to find the wage underneath.',
    'From 6 August 2028 the Employment Leave Act 2026 brings in a 12.5% leave compensation payment for casual hours, covering annual and sick leave. The last figure shows what that would be on the same wage.',
  ],
  sources: ['employment-leave', 'mbie-leave-act'],
  run({ gross, includes }) {
    const base = includes === 'yes' ? gross / 1.08 : gross;
    return {
      results: [
        { label: 'Holiday pay (8%)', value: money(base * 0.08) },
        { label: 'Pay without holiday pay', value: money(base) },
        { label: 'Total before tax', value: money(base * 1.08) },
        { label: 'Leave payment under the 2028 rules', value: money(base * 0.125) },
      ],
      notes: ['The wage without holiday pay must still be at least the minimum wage.'],
    };
  },
});
