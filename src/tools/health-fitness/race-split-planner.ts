import { num } from '../../lib/format';
import { checkPace, parseTime, duration } from '../../lib/health-fitness';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'race-split-planner',
  category: 'health-fitness',
  title: 'Race split planner',
  summary: 'Plan lap or kilometre splits for a goal time, with an even pace, a faster second half or a careful fade, ready to write on your hand.',
  keywords: ['race split calculator', 'negative split calculator', 'lap split planner', 'marathon pace band'],
  inputs: {
    distance: { type: 'number', label: 'Race distance', default: 10, min: 0.2, max: 250, suffix: 'km', help: 'A half marathon is 21.0975 km and a marathon is 42.195 km.' },
    goal: { type: 'text', label: 'Goal time', default: '55:00', help: 'Minutes:seconds, or hours:minutes:seconds.' },
    lap: { type: 'number', label: 'Split every', default: 1, min: 0.05, max: 50, suffix: 'km', help: 'Use 0.4 for a running track.' },
    change: { type: 'number', label: 'Second half faster by', default: 0, min: -20, max: 20, suffix: '%', help: 'Use 0 for even pace, or a minus number if you plan to slow down.' },
  },
  how: [
    'The goal time is shared between the two halves so that the second half takes the percentage less time you asked for. Each split is then timed at its half’s pace.',
    'A slightly faster second half suits most runners. Allow for hills by effort, not by the clock. The last split is shorter when the lap does not divide evenly into the race.',
  ],
  run({ distance, goal, lap, change }) {
    const total = parseTime(goal);
    checkPace(total / distance);
    if (distance / lap > 120) throw new ToolError('That makes more than 120 splits. Use a longer lap.');
    if (lap > distance) throw new ToolError('The split is longer than the race. Make it shorter.');
    const first = total / (2 - change / 100);
    const second = total - first;
    const half = distance / 2;
    const at = (km: number) => first * Math.min(km, half) / half + second * Math.max(0, km - half) / half;
    const marks = Array.from({ length: Math.ceil(distance / lap - 1e-9) }, (_, i) => Math.min(distance, (i + 1) * lap));
    return {
      results: [
        { label: 'First split', value: duration(at(lap)) },
        { label: 'Average pace', value: `${duration(total / distance)} per km` },
        { label: 'First half', value: duration(first) },
        { label: 'Second half', value: duration(second) },
        { label: 'Splits', value: num(marks.length) },
      ],
      tables: [{ caption: 'Your splits', head: ['Distance', 'Split', 'Clock'], rows: marks.map((km, i) => [`${num(km, 4)} km`, duration(at(km) - at(i * lap)), duration(at(km))]) }],
    };
  },
});
