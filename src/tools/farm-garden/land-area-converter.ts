import { AREA } from '../../lib/farm-garden';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'land-area-converter',
  category: 'farm-garden',
  title: 'Acres to hectares converter',
  summary: 'Convert between hectares, acres, square metres, perches and quarter-acre sections, handy for old titles and lifestyle blocks.',
  keywords: ['acres to hectares', 'hectares to acres', 'quarter acre in square metres', 'perches to square metres'],
  inputs: {
    amount: { type: 'number', label: 'Area', default: 10, min: 0, max: 1_000_000_000 },
    unit: { type: 'select', label: 'Measured in', options: { ha: 'Hectares', acre: 'Acres', m2: 'Square metres', quarter: 'Quarter-acre sections', perch: 'Perches', sqft: 'Square feet' }, default: 'acre' },
  },
  how: [
    'One acre is exactly 4,046.8564224 square metres, or about 0.4047 hectares. A hectare is 10,000 square metres.',
    'A quarter-acre section is 40 perches, or about 1,012 square metres. Old New Zealand titles are often written as acres, roods and perches: 4 roods to the acre and 40 perches to the rood.',
  ],
  run({ amount, unit }) {
    const m2 = amount * AREA[unit].m2;
    const [main, other] = unit === 'ha' ? (['acre', 'm2'] as const) : (['ha', unit === 'acre' ? 'm2' : 'acre'] as const);
    return {
      results: [
        { label: AREA[main].name, value: num(m2 / AREA[main].m2, 4) },
        { label: AREA[other].name, value: num(m2 / AREA[other].m2, 4) },
        { label: 'Side of a square that size', value: `${num(Math.sqrt(m2), 1)} m` },
      ],
      tables: [{ caption: 'In every unit', head: ['Unit', 'Area'], rows: Object.values(AREA).map((a) => [a.name, num(m2 / a.m2, 4)]) }],
    };
  },
});
