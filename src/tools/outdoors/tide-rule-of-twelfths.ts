import { clock, minutes } from '../../lib/dates';
import { fixed, hm } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const TWELFTHS = [0, 1, 3, 6, 9, 11, 12];

export default defineTool({
  slug: 'tide-rule-of-twelfths',
  category: 'outdoors',
  title: 'Tide height calculator: rule of twelfths',
  summary: 'Estimate the height of the tide at any time between high and low water using the rule of twelfths, with an hourly chart.',
  keywords: ['rule of twelfths calculator', 'tide height at time', 'tide between high and low nz', 'tide calculator'],
  inputs: {
    time1: { type: 'time', label: 'First tide', default: '06:00', help: 'High or low, from your local tide table.' },
    height1: { type: 'number', label: 'Height of first tide', default: 0.4, min: -2, max: 10, suffix: 'm' },
    time2: { type: 'time', label: 'Next tide', default: '12:12' },
    height2: { type: 'number', label: 'Height of next tide', default: 3.2, min: -2, max: 10, suffix: 'm' },
    at: { type: 'time', label: 'Time you want', default: '08:30' },
  },
  how: ['The gap between the two tides is split into six equal parts. The water moves 1, 2, 3, 3, 2 then 1 twelfths of the range in those parts, so it moves fastest in the middle.', 'Heights inside each part are read off a straight line. If a time is earlier than the first tide, it is taken as after midnight.'],
  sources: ['linz'],
  run({ time1, height1, time2, height2, at }) {
    const start = minutes(time1);
    const after = (t: string) => (minutes(t) - start + 1440) % 1440;
    const gap = after(time2);
    if (gap < 240 || gap > 540) throw new ToolError('High and low tide should be 4 to 9 hours apart. Enter two tides in a row from the same table.');
    const x = after(at);
    if (x > gap) throw new ToolError('The time you want is not between the two tides. Enter the tides on either side of it.');
    const range = height2 - height1;
    const pos = (x / gap) * 6;
    const i = Math.min(5, Math.floor(pos));
    const part = TWELFTHS[i] + (pos - i) * (TWELFTHS[i + 1] - TWELFTHS[i]);
    return {
      results: [
        { label: 'Tide height', value: `${fixed(height1 + (range * part) / 12, 2)} m` },
        { label: 'Tide is', value: range === 0 ? 'Slack' : range > 0 ? 'Coming in' : 'Going out' },
        { label: 'Moving at', value: `${fixed((Math.abs(range) * (TWELFTHS[i + 1] - TWELFTHS[i])) / 12 / (gap / 360), 2)} m an hour` },
        { label: 'Until the next tide', value: hm(gap - x) },
      ],
      charts: [{ type: 'line', title: 'Tide height', labels: TWELFTHS.map((_, k) => clock(start + (gap * k) / 6)), xLabel: 'Time', series: [{ name: 'Height', values: TWELFTHS.map((t) => height1 + (range * t) / 12) }], unit: 'm' }],
      notes: ['An estimate only, not for navigation. Wind, low air pressure, river flow, bars and harbours can change the real height by half a metre or more and shift the time.', 'Harbours with unusual tides do not follow this rule. Keep a generous margin under your keel, and never use it to decide whether a bar, causeway or beach drive is safe.'],
    };
  },
});
