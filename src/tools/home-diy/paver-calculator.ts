import { fixed, money, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'paver-calculator',
  category: 'home-diy',
  title: 'Paver calculator',
  summary: 'Work out the pavers, basecourse and bedding sand for a patio or path, including cuts and breakages.',
  keywords: ['paver calculator nz', 'how many pavers do i need', 'paving sand and base calculator'],
  inputs: {
    length: { type: 'number', label: 'Length', default: 5, min: 0.1, max: 200, suffix: 'm' },
    width: { type: 'number', label: 'Width', default: 4, min: 0.1, max: 200, suffix: 'm' },
    paverL: { type: 'number', label: 'Paver length', default: 400, min: 40, max: 2000, suffix: 'mm' },
    paverW: { type: 'number', label: 'Paver width', default: 400, min: 40, max: 2000, suffix: 'mm' },
    joint: { type: 'number', label: 'Joint', default: 3, min: 0, max: 50, suffix: 'mm' },
    waste: { type: 'number', label: 'Allowance for cuts', default: 5, min: 0, max: 50, suffix: '%' },
    base: { type: 'number', label: 'Compacted base depth', default: 100, min: 0, max: 1000, suffix: 'mm', help: 'Estimate for foot traffic. Driveways need more.' },
    sand: { type: 'number', label: 'Bedding sand depth', default: 25, min: 0, max: 200, suffix: 'mm' },
    price: { type: 'number', label: 'Price per paver', default: 12, min: 0, max: 1000, prefix: '$', help: 'Estimate to replace.' },
  },
  how: [
    'Pavers are the area divided by one paver plus its joint, increased for cuts and rounded up.',
    'Basecourse is area x depth plus 20% because it packs down. Bedding sand is area x depth plus 10%. Dig out the base, sand and paver depth together.',
  ],
  sources: ['building'],
  run({ length, width, paverL, paverW, joint, waste, base, sand, price }) {
    const area = length * width;
    const pavers = up((area * 1e6 * (1 + waste / 100)) / ((paverL + joint) * (paverW + joint)));
    return {
      results: [
        { label: 'Pavers', value: num(pavers) },
        { label: 'Area', value: `${fixed(area, 1)} m²` },
        { label: 'Basecourse', value: `${fixed((area * base * 1.2) / 1000)} m³` },
        { label: 'Bedding sand', value: `${fixed((area * sand * 1.1) / 1000)} m³` },
        { label: 'Paver cost', value: money(pavers * price, 0) },
      ],
      notes: ['Edging, weed mat, jointing sand and plate compactor hire are not included.', 'Slope paving away from the house, and keep it below the floor level by the height the Building Code asks for so water cannot get in.'],
    };
  },
});
