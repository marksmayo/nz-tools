import { fixed, hm } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'marine-units',
  category: 'outdoors',
  title: 'Knots, nautical miles and boat trip time',
  summary: 'Turn a chart distance and boat speed into trip time and fuel used, allowing for current, with nautical miles, km and knots.',
  keywords: ['nautical miles to km', 'knots to kmh boat', 'boat trip time calculator', 'boat speed over ground current'],
  inputs: {
    distance: { type: 'number', label: 'Distance', default: 12, min: 0.1, max: 2000 },
    unit: { type: 'select', label: 'Distance unit', options: { nm: 'Nautical miles', km: 'Kilometres' }, default: 'nm' },
    speed: { type: 'number', label: 'Boat speed through the water', default: 18, min: 0.5, max: 80, suffix: 'knots' },
    current: { type: 'number', label: 'Current', default: 0, min: -15, max: 15, suffix: 'knots', help: 'Positive if it pushes you along, negative if it is against you.' },
    burn: { type: 'number', label: 'Fuel use', default: 25, min: 0, max: 1000, suffix: 'litres an hour', help: 'Estimate. Replace it with your own motor’s figure at this speed.' },
  },
  how: ['A nautical mile is 1.852 km and a knot is one nautical mile an hour. Current is added to boat speed to give speed over the ground.', 'Trip time is distance divided by speed over the ground, and fuel is trip time multiplied by hourly use.'],
  run({ distance, unit, speed, current, burn }) {
    const nm = unit === 'nm' ? distance : distance / 1.852;
    const ground = speed + current;
    if (ground <= 0) throw new ToolError('The current is as strong as the boat speed, so you would never arrive. Raise the speed or wait for the tide.');
    const hours = nm / ground;
    return {
      results: [
        { label: 'Trip time', value: hm(hours * 60) },
        { label: 'Fuel used', value: `${fixed(hours * burn, 1)} L` },
        { label: 'Nautical miles', value: `${fixed(nm, 2)} nm` },
        { label: 'Kilometres', value: `${fixed(nm * 1.852, 2)} km` },
        { label: 'Speed over the ground', value: `${fixed(ground, 1)} kn (${fixed(ground * 1.852, 1)} km/h)` },
      ],
      notes: ['This is one way, with no reserve. Use the thirds rule before you decide how much fuel to take.', 'Wind, chop, load, getting on and off the plane and speed limits (5 knots near shore, swimmers and other boats) all add time and fuel.'],
    };
  },
});
