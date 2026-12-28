import { hm, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const show = (...modes: string[]) => ({ field: 'find', in: modes }) as const;

export default defineTool({
  slug: 'speed-limit-conversion',
  category: 'travel-distance',
  title: 'Average speed calculator',
  summary: 'Work out average speed, distance or travel time from the other two, convert to mph, and see what driving faster really saves.',
  keywords: ['average speed calculator', 'speed distance time calculator', 'km/h to mph', 'time saved by speeding'],
  inputs: {
    find: { type: 'select', label: 'Find', options: { speed: 'Average speed', time: 'Travel time', distance: 'Distance' }, default: 'speed' },
    km: { type: 'number', label: 'Distance', default: 125, min: 0.01, max: 100_000, suffix: 'km', showIf: show('speed', 'time') },
    hours: { type: 'number', label: 'Hours', default: 1, min: 0, max: 1000, integer: true, suffix: 'h', showIf: show('speed', 'distance') },
    mins: { type: 'number', label: 'Minutes', default: 30, min: 0, max: 59, suffix: 'min', showIf: show('speed', 'distance') },
    speed: { type: 'number', label: 'Average speed', default: 80, min: 0.1, max: 2000, suffix: 'km/h', showIf: show('time', 'distance') },
  },
  how: [
    'Speed is distance divided by time. An average includes every slow corner and stop, so it is always below the speed on your dash.',
    'The table shows how long the same distance takes at common speeds. It is maths only: the open road limit is 100 km/h unless signs say otherwise.',
  ],
  sources: ['nzta-roadcode'],
  run({ find, km, hours, mins, speed }) {
    const given = hours + mins / 60;
    if (given === 0) throw new ToolError('Enter a time longer than 0 minutes.');
    const h = find === 'time' ? km / speed : given;
    const v = find === 'speed' ? km / given : speed;
    const d = find === 'distance' ? speed * given : km;
    const results = {
      speed: { label: 'Average speed', value: `${num(v, 1)} km/h` },
      time: { label: 'Travel time', value: hm(h * 60) },
      distance: { label: 'Distance', value: `${num(d, 1)} km` },
    };
    const others = Object.values(results).filter((r) => r !== results[find]);
    return {
      results: [
        results[find], ...others,
        { label: 'In miles per hour', value: `${num(v / 1.609344, 1)} mph` },
        { label: 'Distance covered each second', value: `${num(v / 3.6, 1)} m` },
        { label: 'Pace', value: `${num(60 / v, 2)} min per km` },
      ],
      tables: [{ caption: `Time to cover ${num(d, 1)} km`, head: ['Speed', 'Time'], rows: [50, 60, 80, 90, 100, 110].map((s) => [`${s} km/h`, hm((d / s) * 60)]) }],
    };
  },
});
