import { fixed, hm, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const PATTERNS: [RegExp, (m: RegExpMatchArray) => number][] = [
  [/^(\d+):([0-5]\d)$/, (m) => Number(m[1]) * 60 + Number(m[2])],
  [/^(\d+(?:\.\d+)?)\s*h(?:ours?|rs?)?$/i, (m) => Number(m[1]) * 60],
  [/^(\d+(?:\.\d+)?)\s*m(?:in(?:ute)?s?)?$/i, (m) => Number(m[1])],
  [/^(\d+)\s*h(?:ours?|rs?)?\s*(\d+)\s*m(?:in(?:ute)?s?)?$/i, (m) => Number(m[1]) * 60 + Number(m[2])],
];
function parse(line: string): number {
  const minus = line.startsWith('-');
  const text = (minus ? line.slice(1) : line).trim();
  for (const [re, get] of PATTERNS) {
    const m = text.match(re);
    if (m) return minus ? -get(m) : get(m);
  }
  throw new ToolError(`We could not read "${line}". Write times like 7:30, 1h 45m, 2h or 90 min.`);
}
const signed = (min: number) => (min < 0 ? `-${hm(-min)}` : hm(min));

export default defineTool({
  slug: 'time-add',
  category: 'dates-time',
  title: 'Add up hours and minutes',
  summary: 'Total a list of times such as timesheet entries, in hours and minutes and in decimal hours, with a running total.',
  keywords: ['add hours and minutes', 'timesheet calculator nz', 'add up times', 'sum hours and minutes'],
  inputs: {
    list: { type: 'textarea', label: 'Times', default: '7:30\n8:15\n6h 45m\n-30 min', help: 'One per line, like 7:30, 1h 45m, 2h or 90 min. Start with a minus to take time off.' },
  },
  how: [
    'Each line is turned into minutes and added up. A colon means hours and minutes, so 7:30 is seven and a half hours.',
    'Decimal hours divide the minutes by 60. That is the form most payroll systems want: 7 h 45 min is 7.75.',
  ],
  run({ list }) {
    const lines = list.split('\n').map((s) => s.trim()).filter(Boolean);
    const mins = lines.map(parse);
    let sum = 0;
    const rows = lines.map((line, i) => {
      sum += mins[i];
      return [line, signed(mins[i]), signed(sum)];
    });
    return {
      results: [
        { label: 'Total', value: signed(sum) },
        { label: 'Decimal hours', value: `${fixed(sum / 60)} h` },
        { label: 'Total minutes', value: num(sum) },
        { label: 'Entries', value: num(lines.length) },
        { label: 'Average', value: signed(sum / lines.length) },
      ],
      tables: [{ caption: 'Running total', head: ['Entry', 'Time', 'Total so far'], rows }],
    };
  },
});
