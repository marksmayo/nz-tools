import { ceil } from '../../lib/farm-garden';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'lawn-seed',
  category: 'farm-garden',
  title: 'Lawn seed and fertiliser calculator',
  summary: 'Work out how much lawn seed and fertiliser to buy for a new lawn or for patching up a thin one, with the packs and cost.',
  keywords: ['lawn seed calculator nz', 'grass seed per square metre', 'how much lawn fertiliser', 'oversowing lawn rate'],
  inputs: {
    area: { type: 'number', label: 'Lawn area', default: 80, min: 0.5, max: 100_000, suffix: 'm²' },
    job: { type: 'select', label: 'Job', options: { fresh: 'New lawn', over: 'Oversow a thin lawn' }, default: 'fresh' },
    freshRate: { type: 'number', label: 'New lawn seed rate', default: 30, min: 1, max: 200, suffix: 'g/m²', help: 'An estimate. Use the rate on the pack.', showIf: { field: 'job', in: ['fresh'] } },
    overRate: { type: 'number', label: 'Oversowing seed rate', default: 15, min: 1, max: 200, suffix: 'g/m²', help: 'An estimate. Use the rate on the pack.', showIf: { field: 'job', in: ['over'] } },
    pack: { type: 'number', label: 'Seed pack size', default: 1, min: 0.1, max: 50, suffix: 'kg' },
    price: { type: 'number', label: 'Seed pack price', default: 25, min: 0, max: 2000, prefix: '$', help: 'An estimate to replace.' },
    feed: { type: 'number', label: 'Fertiliser rate', default: 30, min: 0, max: 200, suffix: 'g/m²', help: 'An estimate. Too much burns grass, so follow the pack.' },
  },
  how: [
    'Seed and fertiliser are the area times the rate in grams. Packs are rounded up to whole ones.',
    'Early autumn is usually the best time to sow in New Zealand, with spring second, because the soil is warm and the rain is more reliable. Keep the top of the soil damp until the grass is up.',
  ],
  run({ area, job, freshRate, overRate, pack, price, feed }) {
    const kg = area * (job === 'fresh' ? freshRate : overRate) / 1000;
    const packs = ceil(kg / pack);
    return {
      results: [
        { label: 'Seed needed', value: `${num(kg)} kg` },
        { label: 'Seed packs', value: num(packs) },
        { label: 'Seed cost', value: money(packs * price) },
        { label: 'Fertiliser', value: `${num(area * feed / 1000)} kg` },
        { label: 'Seed for each half', value: `${num(kg / 2)} kg` },
      ],
      notes: ['Spread half the seed walking one way and half at right angles for even cover.'],
    };
  },
});
