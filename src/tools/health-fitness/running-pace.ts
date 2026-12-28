import { num } from '../../lib/format';
import { parseTime, duration, RACES } from '../../lib/health-fitness';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'running-pace',
  category: 'health-fitness',
  title: 'Running pace calculator',
  summary: 'Work out running pace, finish time or distance from the other two, with speed in km/h for the treadmill.',
  keywords: ['running pace calculator nz', 'min per km calculator', 'pace to km/h', 'finish time calculator'],
  inputs: {
    find: { type: 'select', label: 'Work out', options: { pace: 'Pace', time: 'Finish time', distance: 'Distance' }, default: 'pace' },
    distance: { type: 'number', label: 'Distance', default: 5, min: 0.05, max: 1000, suffix: 'km', showIf: { field: 'find', in: ['pace', 'time'] } },
    time: { type: 'text', label: 'Time', default: '30:00', help: 'Minutes:seconds, or hours:minutes:seconds.', showIf: { field: 'find', in: ['pace', 'distance'] } },
    pace: { type: 'text', label: 'Pace per km', default: '6:00', help: 'Minutes:seconds.', showIf: { field: 'find', in: ['time', 'distance'] } },
  },
  how: [
    'Pace is time divided by distance. Finish time is pace times distance, and distance is time divided by pace. Speed in km/h is 3,600 divided by the pace in seconds.',
    'The table keeps the same pace over other distances. Most people slow down as races get longer, so use our race time predictor for a goal.',
  ],
  run({ find, distance, time, pace }) {
    const secs = find === 'pace' ? parseTime(time) / distance : parseTime(pace);
    const km = find === 'distance' ? parseTime(time) / secs : distance;
    if (secs < 60 || secs > 7200) throw new ToolError('That pace is not one a person can run or walk. Check the distance and time.');
    const answers = { pace: `${duration(secs)} per km`, time: duration(secs * km), distance: `${num(km)} km` };
    const all = [{ label: 'Pace', value: answers.pace }, { label: 'Finish time', value: answers.time }, { label: 'Distance', value: answers.distance }];
    const first = { pace: 0, time: 1, distance: 2 }[find];
    return {
      results: [all[first], ...all.filter((_, i) => i !== first), { label: 'Speed', value: `${num(3600 / secs, 1)} km/h` }, { label: 'Pace per mile', value: duration(secs * 1.609344) }],
      tables: [{ caption: 'At this pace', head: ['Distance', 'Time'], rows: Object.entries(RACES).map(([d, name]) => [name, duration(secs * Number(d))]) }],
    };
  },
});
