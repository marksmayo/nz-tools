import { fixed, hm, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'decimal-time',
  category: 'dates-time',
  title: 'Decimal hours converter',
  summary: 'Convert hours and minutes to decimal hours for payroll and invoices, or turn decimal hours back into hours and minutes.',
  keywords: ['decimal hours calculator', 'minutes to decimal hours', '7.75 hours in minutes', 'timesheet decimal conversion'],
  inputs: {
    mode: { type: 'select', label: 'Convert', options: { decimal: 'Hours and minutes to decimal', clock: 'Decimal to hours and minutes' }, default: 'decimal' },
    hours: { type: 'number', label: 'Hours', default: 7, min: 0, max: 100_000, integer: true, showIf: { field: 'mode', in: ['decimal'] } },
    mins: { type: 'number', label: 'Minutes', default: 45, min: 0, max: 59, integer: true, showIf: { field: 'mode', in: ['decimal'] } },
    value: { type: 'number', label: 'Decimal hours', default: 7.75, min: 0, max: 100_000, suffix: 'h', showIf: { field: 'mode', in: ['clock'] } },
    round: { type: 'select', label: 'Round to the nearest', options: { 1: '1 minute', 6: '6 minutes (0.1 h)', 15: '15 minutes (0.25 h)' }, default: '1' },
  },
  how: [
    'Divide the minutes by 60 to get the decimal part, or multiply the decimal part by 60 to get minutes. Remember that 7.30 hours is 7 h 18 min, not 7 h 30 min.',
    'Rounding goes to the nearest step, and halves go up. If you round pay, make sure staff are still paid for all the time they work.',
  ],
  run({ mode, hours, mins, value, round }) {
    const step = Number(round);
    const exact = mode === 'decimal' ? hours * 60 + mins : value * 60;
    const total = Math.round(exact / step + 1e-9) * step;
    const main = { decimal: { label: 'Decimal hours', value: `${fixed(total / 60)} h` }, clock: { label: 'Hours and minutes', value: hm(total) } };
    return {
      results: [
        ...(mode === 'decimal' ? [main.decimal, main.clock] : [main.clock, main.decimal]),
        { label: 'Minutes', value: num(total) },
        { label: 'Changed by rounding', value: `${num(total - exact, 1)} min` },
      ],
      tables: [{ caption: 'Minutes as decimal hours', head: ['Minutes', 'Decimal'], rows: Array.from({ length: 12 }, (_, i) => (i + 1) * 5).map((m) => [String(m), fixed(m / 60)]) }],
    };
  },
});
