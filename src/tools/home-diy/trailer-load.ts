import { fixed, num, pct } from '../../lib/format';
import { DENSITY, MATERIALS } from '../../lib/home-diy';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'trailer-load',
  category: 'home-diy',
  title: 'Trailer load weight calculator',
  summary: 'Check whether a trailer load of soil, gravel, firewood or green waste is over its legal weight, and how deep you can fill it.',
  keywords: ['trailer load weight calculator', 'how much can a trailer carry nz', 'trailer load soil weight', 'unbraked trailer limit 750kg'],
  inputs: {
    length: { type: 'number', label: 'Tray length', default: 2.4, min: 0.5, max: 12, suffix: 'm' },
    width: { type: 'number', label: 'Tray width', default: 1.2, min: 0.5, max: 3, suffix: 'm' },
    fill: { type: 'number', label: 'Load depth', default: 100, min: 10, max: 3000, suffix: 'mm' },
    material: { type: 'select', label: 'Load', options: MATERIALS, default: 'topsoil' },
    tare: { type: 'number', label: 'Weight of the empty trailer', default: 250, min: 50, max: 5000, suffix: 'kg' },
    limit: { type: 'number', label: 'Most the loaded trailer can weigh', default: 750, min: 100, max: 10000, suffix: 'kg', help: 'Use the lowest of the trailer plate, the tow bar, the tyres and what your vehicle can tow with your brakes. Many vehicles can tow no more than about 750 kg unbraked, so check your handbook.' },
  },
  how: [
    'Load weight is tray length x width x depth x density. The empty trailer is added and the total is compared with your limit.',
    'Densities are typical estimates. Wet soil, sand and firewood can weigh a quarter more or worse, so leave a margin.',
  ],
  sources: ['nzta-roadcode'],
  run({ length, width, fill, material, tare, limit }) {
    if (tare >= limit) throw new ToolError('The empty trailer already weighs as much as your limit. Check both weights.');
    const perMm = length * width * DENSITY[material];
    const load = perMm * fill;
    const total = load + tare;
    return {
      results: [
        { label: 'Loaded trailer', value: `${num(total, 0)} kg` },
        { label: 'Verdict', value: total > limit ? `Overloaded by ${num(total - limit, 0)} kg` : 'Within your limit' },
        { label: 'Weight of the load', value: `${num(load, 0)} kg` },
        { label: 'Volume', value: `${fixed((length * width * fill) / 1000)} m³` },
        { label: 'Fill no deeper than', value: `${num(Math.floor((limit - tare) / perMm), 0)} mm` },
        { label: 'Share of your limit', value: pct((total / limit) * 100, 0) },
      ],
      notes: ['Estimated weights are not proof that you are legal. If it is close, use a public weighbridge.', 'Cover or tie down every load, put about 10% of the weight on the tow ball, and check lights, tyres, warrant and the safety chain. The speed limit when towing is 90 km/h.'],
    };
  },
});
