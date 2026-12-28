import { hm, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'walking-steps',
  category: 'health-fitness',
  title: 'Steps to kilometres calculator',
  summary: 'Turn a step count into kilometres and walking time from your height or measured stride, and see the steps in a longer walk.',
  keywords: ['steps to km calculator', 'how many km is 10000 steps', 'steps in a kilometre', 'stride length by height'],
  inputs: {
    steps: { type: 'number', label: 'Steps', default: 10_000, min: 1, max: 1_000_000, integer: true },
    method: { type: 'select', label: 'Step length', options: { height: 'Estimate from my height', own: 'I measured it' }, default: 'height' },
    height: { type: 'number', label: 'Height', default: 170, min: 80, max: 250, suffix: 'cm', showIf: { field: 'method', in: ['height'] } },
    own: { type: 'number', label: 'My step length', default: 70, min: 20, max: 200, suffix: 'cm', help: 'Walk 20 steps, measure the distance and divide by 20.', showIf: { field: 'method', in: ['own'] } },
    cadence: { type: 'number', label: 'Steps a minute', default: 100, min: 20, max: 250, help: 'About 100 is a brisk walk.' },
    goal: { type: 'number', label: 'Walk to compare', default: 5, min: 0.1, max: 3500, suffix: 'km', help: 'Te Araroa, end to end, is about 3,000 km.' },
  },
  how: [
    'Distance is steps times step length. Without a measurement, step length is estimated as 41.4% of height, a common rule of thumb.',
    'Steps are shorter uphill, on rough tracks and with a pack, so a tramp takes more steps than the same distance on a footpath. Phones and watches also miss or invent steps.',
  ],
  run({ steps, method, height, own, cadence, goal }) {
    const step = (method === 'own' ? own : height * 0.414) / 100;
    const km = steps * step / 1000;
    return {
      results: [
        { label: 'Distance', value: `${num(km)} km` },
        { label: 'Step length', value: `${num(step * 100, 1)} cm` },
        { label: 'Steps in a kilometre', value: num(1000 / step, 0) },
        { label: 'Walking time', value: hm(steps / cadence) },
        { label: 'Speed', value: `${num(step * cadence * 0.06, 1)} km/h` },
        { label: 'Steps for your walk', value: num(goal * 1000 / step, 0) },
      ],
      notes: ['There is no magic number of steps. Any increase on what you do now is good for you.'],
    };
  },
});
