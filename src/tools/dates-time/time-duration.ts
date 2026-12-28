import { minutes } from '../../lib/dates';
import { fixed, hm, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'time-duration',
  category: 'dates-time',
  title: 'Time duration calculator',
  summary: 'Work out the hours and minutes between two times, including shifts that run past midnight, with unpaid breaks taken off.',
  keywords: ['hours between two times', 'time duration calculator', 'hours worked calculator', 'time difference overnight'],
  inputs: {
    start: { type: 'time', label: 'Start time', default: '08:30' },
    end: { type: 'time', label: 'End time', default: '17:00' },
    rest: { type: 'number', label: 'Breaks to take off', default: 0, min: 0, max: 1440, integer: true, suffix: 'min' },
    times: { type: 'number', label: 'Times repeated', default: 1, min: 1, max: 365, integer: true, help: 'For example, 5 for the same shift all week.' },
  },
  how: [
    'If the end time is earlier than the start time, it is taken to be the next day. Equal times count as zero.',
    'A shift that crosses a daylight saving change is an hour longer or shorter than the clock suggests. This tool does not adjust for that.',
  ],
  run({ start, end, rest, times }) {
    const gap = (minutes(end) - minutes(start) + 1440) % 1440;
    if (rest > gap) throw new ToolError('Breaks are longer than the time between start and end. Enter a shorter break.');
    const net = gap - rest;
    return {
      results: [
        { label: 'Duration', value: hm(net) },
        { label: 'Decimal hours', value: `${fixed(net / 60)} h` },
        { label: 'Minutes', value: num(net) },
        { label: 'Before breaks', value: hm(gap) },
        { label: 'Ends', value: end < start ? 'The next day' : 'The same day' },
        { label: 'Total for all repeats', value: `${hm(net * times)} (${fixed((net * times) / 60)} h)` },
      ],
    };
  },
});
