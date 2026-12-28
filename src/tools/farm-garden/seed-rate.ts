import { ceil } from '../../lib/farm-garden';
import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'seed-rate',
  category: 'farm-garden',
  title: 'Pasture seed rate calculator',
  summary: 'Work out how much ryegrass, clover and herb seed to buy for a paddock, adjusted for germination, with the cost of the mix.',
  keywords: ['pasture seed rate nz', 'ryegrass sowing rate kg per ha', 'clover sowing rate', 'grass seed per hectare'],
  inputs: {
    area: { type: 'number', label: 'Area to sow', default: 4, min: 0.01, max: 10_000, suffix: 'ha' },
    grass: { type: 'number', label: 'Ryegrass or other grass', default: 20, min: 0, max: 200, suffix: 'kg/ha', help: 'Rates here are common starting points, not a recommendation. Your seed supplier will advise for your cultivar and soil.' },
    clover: { type: 'number', label: 'Clover', default: 4, min: 0, max: 100, suffix: 'kg/ha' },
    herb: { type: 'number', label: 'Plantain or chicory', default: 0, min: 0, max: 100, suffix: 'kg/ha' },
    germination: { type: 'number', label: 'Germination on the seed certificate', default: 90, min: 10, max: 100, suffix: '%' },
    base: { type: 'number', label: 'Germination the rate assumes', default: 90, min: 10, max: 100, suffix: '%' },
    price: { type: 'number', label: 'Average price of the mix', default: 14, min: 0, max: 500, prefix: '$', suffix: 'per kg', help: 'An estimate to replace with a quote.' },
    bag: { type: 'number', label: 'Bag size', default: 25, min: 1, max: 1000, suffix: 'kg' },
  },
  how: [
    'Each rate is scaled by the assumed germination divided by the actual germination, then multiplied by the area. Older seed that germinates poorly needs a higher rate.',
    'Rates should be lower for tetraploid mixes that need clover room, and higher for a poor seedbed. Coated seed weighs more, so ask whether the rate is for bare or coated seed.',
  ],
  run({ area, grass, clover, herb, germination, base, price, bag }) {
    const scale = base / germination;
    const parts = [{ name: 'Grass', rate: grass }, { name: 'Clover', rate: clover }, { name: 'Herb', rate: herb }].filter((p) => p.rate > 0);
    if (parts.length === 0) throw new ToolError('Enter a rate for at least one type of seed.');
    const rate = parts.reduce((t, p) => t + p.rate, 0) * scale;
    const kg = rate * area;
    return {
      results: [
        { label: 'Seed to buy', value: `${num(kg, 1)} kg` },
        { label: 'Sowing rate', value: `${num(rate, 1)} kg/ha` },
        { label: 'Bags', value: num(ceil(kg / bag)) },
        { label: 'Seed cost', value: money(kg * price, 0) },
        { label: 'Drill check over 100 m²', value: `${num(rate * 10, 0)} g` },
      ],
      tables: [{ caption: 'Seed in the mix', head: ['Seed', 'kg/ha', 'Total kg'], rows: parts.map((p) => [p.name, num(p.rate * scale, 1), num(p.rate * scale * area, 1)]) }],
    };
  },
});
