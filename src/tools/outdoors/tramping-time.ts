import { clock, clockDay, minutes } from '../../lib/dates';
import { hm } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const PACE = { fit: { km: 5, climb: 600 }, average: { km: 4, climb: 450 }, slow: { km: 3, climb: 300 } } as const;
const TERRAIN = { track: 1, rough: 1.3, off: 1.6 } as const;

export default defineTool({
  slug: 'tramping-time',
  category: 'outdoors',
  title: 'Tramping time calculator',
  summary: 'Estimate how long a tramp will take from distance, climb, fitness and terrain, and the latest you can set off to be out on time.',
  keywords: ['tramping time calculator', 'naismith rule nz', 'how long will a hike take', 'walking track time estimate'],
  inputs: {
    distance: { type: 'number', label: 'Distance', default: 12, min: 0.1, max: 60, suffix: 'km' },
    ascent: { type: 'number', label: 'Total climb', default: 600, min: 0, max: 4000, suffix: 'm', help: 'Add up all the uphill, not only the difference between start and finish.' },
    pace: { type: 'select', label: 'Pace of the slowest person', options: { fit: 'Fit, light pack (5 km/h, 600 m climb an hour)', average: 'Average (4 km/h, 450 m climb an hour)', slow: 'Heavy pack or children (3 km/h, 300 m climb an hour)' }, default: 'average' },
    terrain: { type: 'select', label: 'Terrain', options: { track: 'Formed track', rough: 'Rough tramping track, roots and rocks (+30%)', off: 'Off track, riverbed or bush (+60%)' }, default: 'track' },
    breaks: { type: 'number', label: 'Breaks for each hour walked', default: 10, min: 0, max: 60, suffix: 'minutes' },
    start: { type: 'time', label: 'Start time', default: '08:00' },
    finish: { type: 'time', label: 'Time you want to be out by', default: '17:00', help: 'Pick a time well before dark.' },
  },
  how: [
    "The fit setting is Naismith’s rule: 5 km an hour on the flat plus an hour for every 600 m of climbing. The other two settings use slower rates.",
    'Terrain multiplies the walking time, then breaks are added. The terrain, average and slow allowances are estimates, not official figures. Track signs from the Department of Conservation take priority over this tool.',
  ],
  sources: ['doc'],
  run({ distance, ascent, pace, terrain, breaks, start, finish }) {
    const p = PACE[pace];
    const walking = (distance / p.km + ascent / p.climb) * TERRAIN[terrain] * 60;
    const total = walking * (1 + breaks / 60);
    if (total > 720) throw new ToolError('This comes to more than 12 hours. Split the trip into days and work out each day on its own.');
    const latest = minutes(finish) - total;
    return {
      results: [
        { label: 'Total time', value: hm(total) },
        { label: 'Walking time', value: hm(walking) },
        { label: 'Arrival time', value: clockDay(minutes(start) + total) },
        { label: 'Latest start', value: latest < 0 ? 'The day before' : clock(latest) },
      ],
      notes: [
        'This leaves out river levels, snow, mud, injuries and navigation mistakes. Carry a head torch and enough gear for an unplanned night out.',
        'Tell someone your plans and when to raise the alarm, and check the forecast and track alerts before you go.',
      ],
    };
  },
});
