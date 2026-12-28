import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'shift-pay',
  category: 'work-leave',
  title: 'Shift and penal rates pay calculator',
  summary: 'Add up a week of ordinary, evening, night and weekend hours with your own penal rates and see your true average rate.',
  keywords: ['penal rates calculator nz', 'shift allowance', 'night shift pay', 'weekend rates'],
  inputs: {
    rate: { type: 'number', label: 'Ordinary hourly rate', default: 30, min: 1, max: 1_000, prefix: '$' },
    ordinary: { type: 'number', label: 'Ordinary hours', default: 24, min: 0, max: 168, suffix: 'hours' },
    evening: { type: 'number', label: 'Evening hours', default: 4, min: 0, max: 168, suffix: 'hours' },
    eveningExtra: { type: 'number', label: 'Evening loading', default: 20, min: 0, max: 200, suffix: '%' },
    night: { type: 'number', label: 'Night hours', default: 8, min: 0, max: 168, suffix: 'hours' },
    nightExtra: { type: 'number', label: 'Night loading', default: 25, min: 0, max: 200, suffix: '%' },
    weekend: { type: 'number', label: 'Weekend hours', default: 8, min: 0, max: 168, suffix: 'hours' },
    weekendExtra: { type: 'number', label: 'Weekend loading', default: 50, min: 0, max: 200, suffix: '%', help: 'Loadings are examples. Use the ones in your agreement; time and a half is 50%.' },
  },
  how: [
    'Each group of hours is paid at your ordinary rate plus its loading.',
    'New Zealand law does not set evening, night or weekend rates. They come from your employment agreement or collective agreement. The exception is public holidays, which must be paid at time and a half or more: use the public holiday pay calculator for those.',
  ],
  sources: ['employment-rights'],
  run({ rate, ordinary, evening, eveningExtra, night, nightExtra, weekend, weekendExtra }) {
    const groups = ([
      ['Ordinary', ordinary, 0], ['Evening', evening, eveningExtra], ['Night', night, nightExtra], ['Weekend', weekend, weekendExtra],
    ] as const).map(([name, hours, extra]) => ({ name, hours, paid: rate * (1 + extra / 100), pay: rate * (1 + extra / 100) * hours }));
    const hours = groups.reduce((t, g) => t + g.hours, 0);
    const pay = groups.reduce((t, g) => t + g.pay, 0);
    if (hours === 0) throw new ToolError('Enter some hours in at least one group.');
    if (hours > 168) throw new ToolError('That is more hours than there are in a week.');
    return {
      results: [
        { label: 'Pay for the week before tax', value: money(pay) },
        { label: 'Extra from loadings', value: money(pay - rate * hours) },
        { label: 'Average hourly rate', value: money(pay / hours) },
        { label: 'Total hours', value: num(hours) },
      ],
      tables: [{
        caption: 'Pay by type of hours', head: ['Hours', 'Number', 'Rate', 'Pay'],
        rows: groups.map((g) => [g.name, num(g.hours), money(g.paid), money(g.pay)]),
      }],
    };
  },
});
