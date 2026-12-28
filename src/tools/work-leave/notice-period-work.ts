import { addDays, addMonths, longDate, weekday } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';
import { holidayMap, isWorkday, REGION_OPTIONS } from '../../lib/work-leave';

const DAYS = { '1': 'Monday', '2': 'Tuesday', '3': 'Wednesday', '4': 'Thursday', '5': 'Friday', '6': 'Saturday', '0': 'Sunday' } as const;

export default defineTool({
  slug: 'notice-period-work',
  category: 'work-leave',
  title: 'Resignation last day calculator',
  summary: 'Enter the day you resign and your notice period to get the date notice ends, your last shift and work days left.',
  keywords: ['notice period calculator nz', 'last day of work', 'resignation notice', 'four weeks notice'],
  inputs: {
    given: { type: 'date', label: 'Date you give notice', default: 'today' },
    amount: { type: 'number', label: 'Notice period', default: 4, min: 1, max: 60, integer: true, help: 'Check your employment agreement.' },
    unit: { type: 'select', label: 'Counted in', options: { weeks: 'Weeks', months: 'Months', working: 'Working days' }, default: 'weeks' },
    days: { type: 'multi', label: 'Days you usually work', options: DAYS, default: ['1', '2', '3', '4', '5'] },
    region: { type: 'select', label: 'Public holidays for', options: REGION_OPTIONS, default: 'national' },
  },
  how: [
    'Notice starts the day after you give it, so four weeks given on a Tuesday ends on a Tuesday. Working days are Monday to Friday, not counting public holidays.',
    'Your last shift is the last day in that period that you usually work and that is not a public holiday.',
    'If your agreement says nothing, notice has to be reasonable for the job. Your agreement may count notice differently, so check its wording.',
  ],
  sources: ['employment-rights', 'public-holidays'],
  run({ given, amount, unit, days, region }) {
    const holidays = holidayMap(given, addMonths(given, unit === 'months' ? amount : 15), region);
    let end = given;
    if (unit === 'weeks') end = addDays(given, amount * 7);
    else if (unit === 'months') end = addMonths(given, amount);
    else for (let left = amount; left > 0;) if (isWorkday(end = addDays(end, 1), holidays)) left--;
    const shifts: string[] = [];
    for (let d = addDays(given, 1); d <= end; d = addDays(d, 1)) {
      if ((days as string[]).includes(String(weekday(d))) && !holidays.has(d)) shifts.push(d);
    }
    if (shifts.length === 0) throw new ToolError('None of your usual work days fall in the notice period. Check the days you ticked.');
    return {
      results: [
        { label: 'Last shift', value: longDate(shifts[shifts.length - 1]) },
        { label: 'Notice ends', value: longDate(end) },
        { label: 'Shifts left after today', value: plural(shifts.length, 'day') },
      ],
    };
  },
});
