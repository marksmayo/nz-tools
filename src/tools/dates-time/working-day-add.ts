import { addDays, diffDays, isWeekend, longDate, year } from '../../lib/dates';
import { holidays, REGION_OPTIONS } from '../../lib/dates-time';
import { num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const RULES = {
  standard: 'Legislation Act: 25 December to 2 January excluded', oia: 'Official Information Act: 25 December to 15 January excluded',
  resource: 'Resource and building consents: 20 December to 10 January excluded', business: 'Monday to Friday, public holidays only',
} as const;
/** [first excluded December day, last excluded January day] as mm-dd. */
const CLOSED = { standard: ['12-25', '01-02'], oia: ['12-25', '01-15'], resource: ['12-20', '01-10'], business: ['13', '00'] };

export default defineTool({
  slug: 'working-day-add',
  category: 'dates-time',
  title: 'Add working days to a date',
  summary: 'Work out a deadline in New Zealand working days, leaving out weekends, public holidays and the Christmas close-down.',
  keywords: ['working days calculator nz', '20 working days from today nz', 'legal working days nz', 'oia deadline calculator'],
  inputs: {
    date: { type: 'date', label: 'Start date', default: 'today', help: 'The day you received or sent it. Counting starts the next day.' },
    days: { type: 'number', label: 'Working days', default: 20, min: 1, max: 500, integer: true },
    rule: { type: 'select', label: 'Which working days', options: RULES, default: 'standard' },
    region: { type: 'select', label: 'Anniversary day to leave out', options: REGION_OPTIONS, default: 'none' },
  },
  how: [
    'The start date is not counted. The tool then steps forward one day at a time, skipping weekends, public holidays (on the day they are observed) and the summer period your rule excludes.',
    'The Legislation Act 2019 definition applies when an Act says "working day" and does not define it. Many Acts have their own version, and the consent laws have been under reform, so check the definition in the law or contract that sets your deadline. This tool is a guide and not legal advice.',
    'Most laws leave out only national holidays. Some, such as those with a local authority or court, leave out the regional anniversary day too.',
  ],
  sources: ['public-holidays'],
  run({ date, days, rule, region }) {
    const [from, to] = CLOSED[rule];
    const off = new Map<number, Set<string>>();
    const holiday = (d: string) => {
      const y = year(d);
      if (!off.has(y)) off.set(y, new Set(holidays(y, region).map((h) => h.observed)));
      return off.get(y)!.has(d);
    };
    let d = date;
    let left = days;
    const skipped = { weekend: 0, holiday: 0, summer: 0 };
    while (left > 0) {
      d = addDays(d, 1);
      const md = d.slice(5);
      if (isWeekend(d)) skipped.weekend++;
      else if (holiday(d)) skipped.holiday++;
      else if (md >= from || md <= to) skipped.summer++;
      else left--;
    }
    return {
      results: [
        { label: 'Deadline', value: longDate(d) },
        { label: 'Calendar days', value: plural(diffDays(date, d), 'day') },
        { label: 'Weekend days skipped', value: num(skipped.weekend) },
        { label: 'Public holidays skipped', value: num(skipped.holiday) },
        { label: 'Other summer close-down days skipped', value: num(skipped.summer) },
      ],
    };
  },
});
