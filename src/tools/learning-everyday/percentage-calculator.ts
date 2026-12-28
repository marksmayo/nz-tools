import { num, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const MODES = { of: 'Find a percentage of a number', share: 'What percentage one number is of another', change: 'Percentage increase or decrease' } as const;
const RANGE = { min: -1_000_000_000_000, max: 1_000_000_000_000 } as const;

export default defineTool({
  slug: 'percentage-calculator',
  category: 'learning-everyday',
  title: 'Percentage calculator',
  summary: 'Find a percentage of a number, what percent one number is of another, or the percentage increase or decrease between two.',
  keywords: ['percentage calculator', 'percentage increase calculator', 'what percent is x of y', 'percentage change nz'],
  inputs: {
    mode: { type: 'select', label: 'What to work out', options: MODES, default: 'of' },
    percent: { type: 'number', label: 'Percentage', default: 15, ...RANGE, suffix: '%', showIf: { field: 'mode', in: ['of'] } },
    number: { type: 'number', label: 'Of this number', default: 240, ...RANGE, showIf: { field: 'mode', in: ['of'] } },
    part: { type: 'number', label: 'This number', default: 45, ...RANGE, showIf: { field: 'mode', in: ['share'] } },
    whole: { type: 'number', label: 'Out of', default: 60, ...RANGE, showIf: { field: 'mode', in: ['share'] } },
    from: { type: 'number', label: 'Old value', default: 80, ...RANGE, showIf: { field: 'mode', in: ['change'] } },
    to: { type: 'number', label: 'New value', default: 92, ...RANGE, showIf: { field: 'mode', in: ['change'] } },
  },
  how: [
    'A percentage of a number is the number x the percentage / 100. A share is the part / the whole x 100. A change is the difference / the old value x 100.',
    'A rise and a fall of the same percentage do not cancel out: up 25% and then down 25% leaves you 6.25% lower. To undo a rise of 25% you need a fall of 20%.',
  ],
  run({ mode, percent, number, part, whole, from, to }) {
    if (mode === 'of') {
      const part = (number * percent) / 100;
      return {
        results: [
          { label: 'Answer', value: num(part, 4) },
          { label: 'Number plus the percentage', value: num(number + part, 4) },
          { label: 'Number less the percentage', value: num(number - part, 4) },
        ],
      };
    }
    if (mode === 'share') {
      if (whole === 0) throw new ToolError('You cannot take a share of 0. Enter a different "Out of" number.');
      return {
        results: [
          { label: 'Answer', value: pct((part / whole) * 100, 4) },
          { label: 'What is left', value: pct(100 - (part / whole) * 100, 4) },
        ],
      };
    }
    if (from === 0) throw new ToolError('There is no percentage change from 0. Enter a different old value.');
    const change = ((to - from) / Math.abs(from)) * 100;
    return {
      results: [
        { label: 'Answer', value: change === 0 ? 'No change' : `${pct(Math.abs(change), 4)} ${change > 0 ? 'increase' : 'decrease'}` },
        { label: 'Difference', value: num(to - from, 4) },
        { label: 'Change needed to go back', value: to === 0 ? 'Not possible from 0' : pct(((from - to) / Math.abs(to)) * 100, 4) },
      ],
    };
  },
});
