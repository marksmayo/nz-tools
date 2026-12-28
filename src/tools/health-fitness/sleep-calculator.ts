import { clock, minutes } from '../../lib/dates';
import { hm } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'sleep-calculator',
  category: 'health-fitness',
  title: 'Sleep cycle calculator',
  summary: 'Find bedtimes that end on a full sleep cycle for your alarm, or wake times if you are heading to bed now.',
  keywords: ['sleep calculator nz', 'what time should i go to bed', 'sleep cycle 90 minutes', 'bedtime calculator'],
  inputs: {
    mode: { type: 'select', label: 'I know', options: { wake: 'When I need to wake', bed: 'When I am going to bed' }, default: 'wake' },
    time: { type: 'time', label: 'Time', default: '06:30' },
    drift: { type: 'number', label: 'Time to fall asleep', default: 15, min: 0, max: 120, integer: true, suffix: 'minutes' },
    cycle: { type: 'number', label: 'Length of a cycle', default: 90, min: 70, max: 120, integer: true, suffix: 'minutes', help: 'About 90 minutes is average. It varies between people and through the night.' },
  },
  how: [
    'A night is made of cycles of roughly 90 minutes. The times shown fit a whole number of cycles plus the time you take to fall asleep.',
    'Most adults need 7 to 9 hours, so five or six cycles suits most people. Getting enough sleep matters far more than hitting the exact end of a cycle. Children and teenagers need longer.',
  ],
  run({ mode, time, drift, cycle }) {
    const at = (cycles: number) => clock(minutes(time) + (mode === 'wake' ? -1 : 1) * (cycles * cycle + drift));
    return {
      results: [
        { label: mode === 'wake' ? 'Go to bed at' : 'Set your alarm for', value: at(5) },
        { label: 'Time asleep', value: hm(5 * cycle) },
        { label: 'One more cycle', value: at(6) },
        { label: 'One fewer cycle', value: at(4) },
      ],
      tables: [{ caption: 'All options', head: ['Cycles', 'Sleep', mode === 'wake' ? 'Bedtime' : 'Wake time'], rows: [6, 5, 4, 3].map((c) => [String(c), hm(c * cycle), at(c)]) }],
      notes: ['If you often cannot sleep, snore heavily, or nod off in the day, see your doctor. Never drive when you are sleepy.'],
    };
  },
});
