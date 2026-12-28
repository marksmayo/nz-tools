import { fixed, money, num } from '../../lib/format';
import { DENSITY, MATERIALS, up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'gravel-calculator',
  category: 'home-diy',
  title: 'Gravel, mulch and soil calculator',
  summary: 'Work out cubic metres, tonnes and trailer loads of gravel, mulch, topsoil or sand for a driveway, path or garden bed.',
  keywords: ['gravel calculator nz', 'mulch calculator', 'topsoil calculator m3', 'how many trailer loads of gravel'],
  inputs: {
    length: { type: 'number', label: 'Length', default: 6, min: 0.1, max: 1000, suffix: 'm' },
    width: { type: 'number', label: 'Width', default: 3, min: 0.1, max: 1000, suffix: 'm' },
    depth: { type: 'number', label: 'Finished depth', default: 75, min: 5, max: 2000, suffix: 'mm', help: 'Bark mulch is often 75 to 100 mm. Driveways need several layers.' },
    material: { type: 'select', label: 'Material', options: MATERIALS, default: 'gravel' },
    compact: { type: 'number', label: 'Extra for settling', default: 15, min: 0, max: 50, suffix: '%', help: 'Estimate. Basecourse packs down by about this much.' },
    trailer: { type: 'number', label: 'Trailer holds', default: 0.75, min: 0.1, max: 20, suffix: 'm³' },
    payload: { type: 'number', label: 'Trailer can carry', default: 0.5, min: 0.05, max: 10, suffix: 'tonnes', help: 'What it can legally carry, after its own weight.' },
    price: { type: 'number', label: 'Price', default: 90, min: 0, max: 2000, prefix: '$', suffix: 'a m³', help: 'Estimate to replace.' },
  },
  how: [
    'Volume is length x width x depth, increased for settling. Weight uses typical densities, which are estimates and rise when the material is wet.',
    'Trailer loads use whichever runs out first, space or weight. With gravel, sand and soil it is nearly always weight.',
  ],
  run({ length, width, depth, material, compact, trailer, payload, price }) {
    const m3 = ((length * width * depth) / 1000) * (1 + compact / 100);
    const tonnes = m3 * DENSITY[material];
    const [bySpace, byWeight] = [up(m3 / trailer), up(tonnes / payload)];
    return {
      results: [
        { label: 'Volume to order', value: `${fixed(m3)} m³` },
        { label: 'Weight', value: `${fixed(tonnes, 1)} t` },
        { label: 'Trailer loads', value: num(Math.max(bySpace, byWeight)) },
        { label: 'Loads limited by', value: byWeight > bySpace ? 'Weight' : 'Space' },
        { label: 'Material cost', value: money(m3 * price, 0) },
      ],
      notes: ['For more than a few trailer loads, compare the price of a truck delivery.', 'Compost, soil and mulch can carry legionella. Wear a mask and gloves, open bags away from your face and wash your hands.'],
    };
  },
});
