import { floor } from '../../lib/farm-garden';
import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'plant-spacing',
  category: 'farm-garden',
  title: 'Plant spacing calculator',
  summary: 'Find how many plants fit a bed or bank in a square grid or a staggered pattern, and how many you need for each square metre.',
  keywords: ['plant spacing calculator', 'plants per square metre', 'how many plants do i need', 'native planting spacing nz'],
  inputs: {
    length: { type: 'number', label: 'Bed length', default: 6, min: 0.1, max: 10_000, suffix: 'm' },
    width: { type: 'number', label: 'Bed width', default: 2, min: 0.1, max: 10_000, suffix: 'm' },
    spacing: { type: 'number', label: 'Gap between plants', default: 50, min: 2, max: 2000, suffix: 'cm' },
    edge: { type: 'number', label: 'Gap from the edge', default: 25, min: 0, max: 1000, suffix: 'cm' },
    pattern: { type: 'select', label: 'Pattern', options: { square: 'Square grid', triangle: 'Staggered rows' }, default: 'square' },
  },
  how: [
    'Rows run along the length. In a square grid the rows are one spacing apart.',
    'In staggered rows each plant sits between two in the next row, so rows can be 0.866 of the spacing apart and more plants fit. The second row and every other row after it starts half a gap in.',
  ],
  run({ length, width, spacing, edge, pattern }) {
    const gap = spacing / 100;
    const l = length - edge / 50;
    const w = width - edge / 50;
    if (l < 0 || w < 0) throw new ToolError('The edge gap leaves no room to plant. Make it smaller.');
    const staggered = pattern === 'triangle';
    const rows = floor(w / (staggered ? gap * Math.sqrt(0.75) : gap)) + 1;
    const odd = floor(l / gap) + 1;
    const even = staggered ? floor((l - gap / 2) / gap) + 1 : odd;
    const plants = Math.ceil(rows / 2) * odd + Math.floor(rows / 2) * even;
    const area = length * width;
    return {
      results: [
        { label: 'Plants needed', value: num(plants) },
        { label: 'Rows', value: num(rows) },
        { label: 'Plants in the first row', value: num(odd) },
        { label: 'Bed area', value: `${num(area)} m²` },
        { label: 'Plants per square metre', value: num(plants / area, 1) },
      ],
    };
  },
});
