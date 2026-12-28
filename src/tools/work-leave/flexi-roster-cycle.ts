import { addDays, diffDays, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const PATTERNS = {
  fourFour: 'WWWWOOOO', dayNight: 'DDNNOOOO', pitman: 'WWOOWWWOOWWOOO', sevenSeven: 'WWWWWWWOOOOOOO', fourteen: `${'W'.repeat(14)}${'O'.repeat(14)}`,
};
const NAMES: Record<string, string> = { W: 'Working', D: 'Day shift', N: 'Night shift', O: 'Off' };

export default defineTool({
  slug: 'flexi-roster-cycle',
  category: 'work-leave',
  title: 'Roster cycle calendar',
  summary: 'Check whether you are working or off on any date on a rotating roster, such as 4 on 4 off, and see the next two weeks.',
  keywords: ['4 on 4 off roster calculator', 'shift roster calendar', 'rotating roster nz', 'am I working that day'],
  inputs: {
    pattern: {
      type: 'select', label: 'Roster', default: 'fourFour',
      options: { fourFour: '4 on, 4 off', dayNight: '2 days, 2 nights, 4 off', pitman: '2-2-3 (fortnightly)', sevenSeven: '7 on, 7 off', fourteen: '14 on, 14 off', custom: 'My own pattern' },
    },
    on: { type: 'number', label: 'Days on', default: 5, min: 1, max: 60, integer: true, suffix: 'days', showIf: { field: 'pattern', in: ['custom'] } },
    off: { type: 'number', label: 'Days off', default: 3, min: 1, max: 60, integer: true, suffix: 'days', showIf: { field: 'pattern', in: ['custom'] } },
    start: { type: 'date', label: 'First day of any cycle', default: '2026-12-01', help: 'The first day on after days off. It can be in the past or the future.' },
    check: { type: 'date', label: 'Date to check', default: 'today' },
  },
  how: [
    'The roster repeats from the first day of the cycle, forwards and backwards, so any starting date works. The 2-2-3 roster is 2 on, 2 off, 3 on, 2 off, 2 on, 3 off.',
    'Night shifts are listed on the date they start. Leave, swaps and public holidays are not included.',
  ],
  run({ pattern, on, off, start, check }) {
    const days = pattern === 'custom' ? 'W'.repeat(on) + 'O'.repeat(off) : PATTERNS[pattern];
    const at = (d: string) => ((diffDays(start, d) % days.length) + days.length) % days.length;
    const now = days[at(check)];
    let next = addDays(check, 1);
    while (days[at(next)] === now) next = addDays(next, 1);
    const ahead = Array.from({ length: 28 }, (_, i) => addDays(check, i));
    return {
      results: [
        { label: 'On that date', value: NAMES[now] },
        { label: 'Day of the cycle', value: `${at(check) + 1} of ${days.length}` },
        { label: 'Next change', value: `${NAMES[days[at(next)]]} from ${longDate(next)}` },
        { label: 'Work days in the 28 days from then', value: plural(ahead.filter((d) => days[at(d)] !== 'O').length, 'day') },
      ],
      tables: [{ caption: 'Next 14 days', head: ['Date', 'Roster'], rows: ahead.slice(0, 14).map((d) => [longDate(d), NAMES[days[at(d)]]]) }],
    };
  },
});
