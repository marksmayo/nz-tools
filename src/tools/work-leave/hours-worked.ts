import { hm, money, num, plural } from '../../lib/format';
import { minutes } from '../../lib/dates';
import { defineTool, ToolError } from '../../lib/types';

const TIME = '([01]\\d|2[0-3]|\\d):([0-5]\\d)';
/** The name cannot hold a time, or a split shift on one line would lose its first half. */
const LINE = new RegExp(`^((?:(?!\\d:[0-5]\\d).)*?)\\s*\\b${TIME}\\s*(?:-|to)\\s*${TIME}(?:\\s+(\\d{1,3}))?$`, 'i');

export default defineTool({
  slug: 'hours-worked',
  category: 'work-leave',
  title: 'Timesheet hours calculator',
  summary: 'Type your start, finish and break for each shift to get total hours, decimal hours and gross pay, even past midnight.',
  keywords: ['timesheet calculator nz', 'hours worked calculator', 'work hours calculator with breaks', 'decimal hours'],
  inputs: {
    shifts: { type: 'textarea', label: 'Shifts, one per line', default: 'Mon 08:30-17:00 30\nTue 08:30-17:00 30\nWed 09:00-15:15 30\nFri 22:00-06:00 30', help: 'Day, start-finish in 24 hour time, then unpaid break in minutes. Example: Mon 08:30-17:00 30' },
    rate: { type: 'number', label: 'Hourly rate', default: 28, min: 0, max: 1_000, prefix: '$', help: 'Leave at 0 if you only need the hours.' },
  },
  how: [
    'Each shift is finish minus start minus the unpaid break. If the finish is not later than the start, the shift is counted as ending the next day.',
    'Decimal hours are what most payroll systems want: 7 hours 30 minutes is 7.5. Paid 10 minute rest breaks should not be taken off. Overtime rates are not included.',
  ],
  run({ shifts, rate }) {
    const rows = shifts.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
      const m = LINE.exec(line);
      if (!m) throw new ToolError(`Could not read "${line}". Write it like: Mon 08:30-17:00 30. Put each half of a split shift on its own line.`);
      const start = minutes(`${m[2].padStart(2, '0')}:${m[3]}`);
      const finish = minutes(`${m[4].padStart(2, '0')}:${m[5]}`);
      const rest = Number(m[6] ?? 0);
      const worked = finish - start + (finish <= start ? 1440 : 0) - rest;
      if (worked < 0) throw new ToolError(`The break is longer than the shift in "${line}".`);
      return { line, rest, worked };
    });
    const total = rows.reduce((t, r) => t + r.worked, 0);
    return {
      results: [
        { label: 'Total hours', value: hm(total) },
        { label: 'Decimal hours', value: num(total / 60) },
        { label: 'Gross pay', value: money((total / 60) * rate) },
        { label: 'Average shift', value: hm(total / rows.length) },
        { label: 'Shifts', value: plural(rows.length, 'shift') },
      ],
      notes: rows.some((r) => r.worked > 960) ? ['One of these shifts is over 16 hours. Use 24 hour time: 5:30 in the afternoon is 17:30.'] : [],
      tables: [{
        caption: 'Hours by shift', head: ['Shift', 'Break', 'Hours', 'Decimal'],
        rows: rows.map((r) => [r.line, hm(r.rest), hm(r.worked), num(r.worked / 60)]),
      }],
    };
  },
});
