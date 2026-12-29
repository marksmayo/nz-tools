import { clockDay, minutes } from '../../lib/dates';
import { TOWN_OPTIONS } from '../../data/towns';
import { hm, num } from '../../lib/format';
import { requireDifferent, ROAD_NOTE, route } from '../../lib/travel-distance';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'driving-breaks',
  category: 'travel-distance',
  title: 'Drive with rest stops',
  summary: 'Plan a long drive with a break every two hours and see when to stop, when you will arrive, and how much time breaks add.',
  keywords: ['driving breaks every 2 hours', 'arrival time with stops', 'driver fatigue nz', 'long drive planner'],
  inputs: {
    mode: { type: 'select', label: 'Drive', options: { towns: 'Between two towns', time: 'I know the driving time' }, default: 'towns' },
    from: { type: 'select', label: 'From', options: TOWN_OPTIONS, default: 'auckland', showIf: { field: 'mode', in: ['towns'] } },
    to: { type: 'select', label: 'To', options: TOWN_OPTIONS, default: 'wellington', showIf: { field: 'mode', in: ['towns'] } },
    hours: { type: 'number', label: 'Driving time', default: 5, min: 0.1, max: 48, suffix: 'hours', showIf: { field: 'mode', in: ['time'] } },
    leave: { type: 'time', label: 'Leaving at', default: '08:00' },
    every: { type: 'number', label: 'Break every', default: 2, min: 0.5, max: 6, suffix: 'hours' },
    rest: { type: 'number', label: 'Length of each break', default: 15, min: 0, max: 240, integer: true, suffix: 'min' },
  },
  how: [
    'A break is added each time you finish a full stretch of driving, except when you have already arrived. Safety advice in New Zealand is to stop at least every two hours.',
    'Town times are typical and leave out traffic. Routes across Cook Strait depend on your sailing, so plan the drive on each island separately. Breaks help, but only sleep fixes tiredness. Truck and passenger service drivers have legal work time limits that this tool does not cover.',
  ],
  run({ mode, from, to, hours, leave, every, rest }) {
    let drive = hours * 60;
    if (mode === 'towns') {
      requireDifferent(from, to);
      const r = route(from, to);
      if (r.ferries) throw new ToolError('That trip needs the Cook Strait ferry. Plan it as two drives: one to Wellington or Picton, and one after the sailing.');
      drive = r.min;
    }
    const gap = every * 60;
    const stops = Math.ceil(drive / gap - 1e-9) - 1;
    const start = minutes(leave);
    const total = drive + stops * rest;
    return {
      results: [
        { label: 'Arrive at', value: clockDay(start + total) },
        { label: 'Breaks', value: num(stops) },
        { label: 'Driving time', value: hm(drive) },
        { label: 'Total time', value: hm(total) },
        { label: 'Arrival without breaks', value: clockDay(start + drive) },
      ],
      tables: stops ? [{
        caption: 'When to stop', head: ['Break', 'Stop at', 'Back on the road', 'Driving left'],
        rows: Array.from({ length: stops }, (_, i) => {
          const at = start + (i + 1) * gap + i * rest;
          return [String(i + 1), clockDay(at), clockDay(at + rest), hm(drive - (i + 1) * gap)];
        }),
      }] : [],
      notes: [
        ...(mode === 'towns' ? [ROAD_NOTE] : []),
        ...(drive > 480 ? ['This is more than 8 hours of driving. Consider sharing it or staying a night on the way.'] : []),
      ],
    };
  },
});
