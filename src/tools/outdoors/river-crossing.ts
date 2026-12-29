import { fixed, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'river-crossing',
  category: 'outdoors',
  title: 'River flow estimate and crossing check',
  summary: 'Estimate river speed and flow with a floating stick, and check it against the main reasons not to cross. If in doubt, stay out.',
  keywords: ['river crossing safety nz', 'river flow calculator cumecs', 'is it safe to cross a river', 'measure river speed'],
  inputs: {
    width: { type: 'number', label: 'River width', default: 8, min: 0.5, max: 500, suffix: 'm' },
    depth: { type: 'number', label: 'Average depth', default: 0.3, min: 0.01, max: 20, suffix: 'm' },
    deepest: { type: 'number', label: 'Deepest part you would wade', default: 0.4, min: 0.01, max: 20, suffix: 'm', help: 'If you cannot see the bottom, do not cross.' },
    float: { type: 'number', label: 'Distance a stick floats', default: 10, min: 1, max: 200, suffix: 'm' },
    seconds: { type: 'number', label: 'Time the stick takes', default: 15, min: 0.5, max: 600, suffix: 'seconds', help: 'Throw it into the fastest water and use the quickest of three tries.' },
    thigh: { type: 'number', label: 'Mid-thigh height of the shortest person', default: 0.6, min: 0.2, max: 1.2, suffix: 'm' },
    signs: { type: 'multi', label: 'Any of these?', options: { dirty: 'Water is dirty, cloudy or rising', debris: 'Logs or debris in the water, or boulders rolling', exit: 'No easy way out, or rapids, trees or drops downstream', rain: 'Heavy rain now, recently or upstream', skill: 'Anyone is unsure, tired, alone or untrained' }, default: [] },
  },
  how: [
    'Flow is width x average depth x speed. Water at the surface moves faster than below, so the average is taken as 85% of the stick’s speed.',
    'The Mountain Safety Council and DOC say the water should be below the thighs of the shortest person and no faster than walking pace. This page takes 1 metre a second (3.6 km/h) as the limit, a slow walk, to stay on the careful side.',
    'It also stops you when depth multiplied by speed is over 0.5, or when you tick any warning sign. That 0.5 is our own cautious setting, half the level some trampers use as unsafe.',
  ],
  sources: ['doc', 'msc'],
  run({ width, depth, deepest, float, seconds, thigh, signs }) {
    const speed = float / seconds;
    // The deepest part cannot be shallower than the average, so go by the worse of the two.
    const worst = Math.max(depth, deepest);
    const force = worst * speed;
    const reasons = [
      worst >= thigh && 'It is thigh deep or more on the shortest person.',
      speed > 1 && 'It is flowing faster than a slow walk.',
      force > 0.5 && 'The mix of depth and speed is strong enough to knock people over.',
      signs.length > 0 && 'You ticked at least one warning sign.',
    ].filter((r) => r !== false);
    return {
      results: [
        { label: 'Decision', value: reasons.length > 0 ? 'Do not cross' : 'No limit reached, but if in doubt stay out' },
        { label: 'Surface speed', value: `${fixed(speed)} m/s (${fixed(speed * 3.6, 1)} km/h)` },
        { label: 'River flow', value: `${fixed(width * depth * speed * 0.85)} cumecs` },
        { label: 'Depth times speed', value: fixed(force) },
        { label: 'Reasons against', value: num(reasons.length) },
      ],
      notes: [
        ...reasons,
        'This page can never tell you a river is safe. It cannot see holes, slippery rocks, undercut banks, cold, the strength of your group or a flood coming down the valley.',
        'You are always allowed to wait, turn back or use a bridge. Rivers can drop within hours after rain stops. Carry spare food so that waiting is easy.',
        'Get hands-on training before you cross rivers, and learn the mutual support method. In an emergency call 111 or set off your beacon.',
      ],
    };
  },
});
