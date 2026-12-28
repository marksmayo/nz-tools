import { fixed, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

/** Highest riser, smallest tread, steepest pitch, from D1/AS1 as given by BRANZ. */
const LIMIT = { main: [190, 280, 37], secondary: [200, 250, 41], service: [220, 220, 47] } as const;

export default defineTool({
  slug: 'stair-calculator',
  category: 'home-diy',
  title: 'Stair rise and going calculator',
  summary: 'Work out the number of steps, riser height, pitch and total run for a stair, checked against Building Code D1/AS1 limits.',
  keywords: ['stair calculator nz', 'stair riser height nz', 'maximum riser height building code nz', 'stair going and pitch'],
  inputs: {
    rise: { type: 'number', label: 'Total rise, floor to floor', default: 2700, min: 100, max: 6000, suffix: 'mm', help: 'Between finished floor levels.' },
    type: { type: 'select', label: 'Kind of stair', options: { main: 'Main or shared stair in a home', secondary: 'Secondary private stair', service: 'Service or minor private stair' }, default: 'main' },
    going: { type: 'number', label: 'Tread depth (going)', default: 280, min: 150, max: 500, suffix: 'mm' },
  },
  how: [
    'The total rise is divided by the highest riser allowed and rounded up, so every step is the same height and under the limit. There is one fewer tread than risers, because the top floor is the last step.',
    'Limits: 190 mm riser, 280 mm tread and 37 degrees for main and shared stairs; 200, 250 and 41 for secondary private stairs; 220, 220 and 47 for service and minor private stairs. They come from D1/AS1 as reproduced in a BRANZ guide.',
  ],
  sources: ['branz', 'building'],
  run({ rise, type, going }) {
    const [maxRiser, minTread, maxPitch] = LIMIT[type];
    const risers = up(rise / maxRiser);
    const riser = rise / risers;
    const pitch = (Math.atan(riser / going) * 180) / Math.PI;
    return {
      results: [
        { label: 'Risers', value: num(risers) },
        { label: 'Height of each riser', value: `${fixed(riser, 1)} mm` },
        { label: 'Treads', value: num(risers - 1) },
        { label: 'Length of the flight', value: `${fixed(((risers - 1) * going) / 1000)} m` },
        { label: 'Pitch', value: `${fixed(pitch, 1)}° (limit ${maxPitch}°)` },
        { label: 'Riser and tread check', value: going >= minTread ? 'Within the limits' : `Tread too small, needs ${minTread} mm` },
      ],
      notes: ['Accessible stairs, common stairs in public buildings, winders, spirals and ladders have other rules. Headroom, handrails, landings, slip resistance and barriers are not checked here.', 'Uneven steps cause falls, so allow for floor coverings when you measure. A new or changed stair may need a building consent. Check with your council or designer.'],
    };
  },
});
