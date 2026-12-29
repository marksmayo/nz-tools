import { clockDay, minutes } from '../../lib/dates';
import { hm, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const WALK = { slow: 'Easy, 4 km/h', normal: 'Normal, 5 km/h', brisk: 'Brisk, 5.6 km/h' } as const;
const BIKE = { slow: 'Easy, 14 km/h', normal: 'Commuting, 17 km/h', fast: 'Quick, 21 km/h' } as const;
/** [km/h, MET] from the Compendium of Physical Activities. */
const WALK_SPEED = { slow: [4, 3], normal: [5, 3.5], brisk: [5.6, 4.3] } as const;
const BIKE_SPEED = { slow: [14, 4], normal: [17, 6.8], fast: [21, 8] } as const;

export default defineTool({
  slug: 'walking-time-city',
  category: 'travel-distance',
  title: 'Walking and cycling time calculator',
  summary: 'Turn a distance around town into walking and cycling minutes, arrival time and energy burned, with extra time for hills.',
  keywords: ['walking time calculator', 'how long to walk 5 km', 'cycling time calculator nz', 'calories burned walking'],
  inputs: {
    km: { type: 'number', label: 'Distance', default: 3, min: 0.1, max: 200, suffix: 'km' },
    climb: { type: 'number', label: 'Uphill climb', default: 0, min: 0, max: 3000, suffix: 'm', help: 'Total height gained. Leave at 0 for flat streets.' },
    walk: { type: 'select', label: 'Walking pace', options: WALK, default: 'normal' },
    bike: { type: 'select', label: 'Cycling pace', options: BIKE, default: 'normal' },
    weight: { type: 'number', label: 'Your weight', default: 75, min: 20, max: 300, suffix: 'kg' },
    leave: { type: 'time', label: 'Leaving at', default: '08:00' },
  },
  how: [
    'Time is distance divided by speed, plus one minute for every 10 metres you climb. That is Naismith’s walking rule, and we use it for bikes as well, so cycling uphill is a rough figure.',
    'Energy uses standard activity values (METs) for each pace: METs times weight times hours. It includes the energy you would burn at rest. Treat it as a guide, because fitness, wind and hills all change it.',
  ],
  run({ km, climb, walk, bike, weight, leave }) {
    const go = ([speed, met]: readonly [number, number]) => {
      const min = (km / speed) * 60 + climb / 10;
      return { min, kcal: (met * weight * min) / 60 };
    };
    const w = go(WALK_SPEED[walk]);
    const b = go(BIKE_SPEED[bike]);
    return {
      results: [
        { label: 'Walking time', value: hm(w.min) },
        { label: 'Cycling time', value: hm(b.min) },
        { label: 'Walk arrives', value: clockDay(minutes(leave) + w.min) },
        { label: 'Bike arrives', value: clockDay(minutes(leave) + b.min) },
        { label: 'Energy walking', value: `${num(w.kcal, 0)} kcal (${num(w.kcal * 4.184, 0)} kJ)` },
        { label: 'Energy cycling', value: `${num(b.kcal, 0)} kcal (${num(b.kcal * 4.184, 0)} kJ)` },
      ],
      tables: [{
        caption: 'Flat walking and cycling times at your pace', head: ['Distance', 'Walk', 'Bike'],
        rows: [1, 2, 3, 5, 8, 10].map((d) => [`${d} km`, hm((d / WALK_SPEED[walk][0]) * 60), hm((d / BIKE_SPEED[bike][0]) * 60)]),
      }],
    };
  },
});
