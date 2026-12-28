import { ceil, floor } from '../../lib/farm-garden';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'shelterbelt-trees',
  category: 'farm-garden',
  title: 'Shelterbelt tree calculator',
  summary: 'Count the trees for a shelterbelt or farm planting from its length, rows and spacing, with spares and the land it takes up.',
  keywords: ['shelterbelt calculator', 'how many trees for a shelterbelt', 'tree spacing calculator nz', 'farm planting trees per row'],
  inputs: {
    length: { type: 'number', label: 'Length of the belt', default: 200, min: 1, max: 50_000, suffix: 'm' },
    rows: { type: 'number', label: 'Rows', default: 2, min: 1, max: 20, integer: true },
    spacing: { type: 'number', label: 'Gap between trees', default: 2, min: 0.2, max: 20, suffix: 'm' },
    rowGap: { type: 'number', label: 'Gap between rows', default: 2.5, min: 0.2, max: 20, suffix: 'm' },
    offset: { type: 'checkbox', label: 'Offset every second row', default: true },
    edge: { type: 'number', label: 'Clearance to each fence', default: 1.5, min: 0, max: 20, suffix: 'm' },
    spare: { type: 'number', label: 'Spares for losses', default: 10, min: 0, max: 100, suffix: '%' },
    price: { type: 'number', label: 'Price per tree', default: 6, min: 0, max: 500, prefix: '$', help: 'An estimate to replace, including guards if you use them.' },
    height: { type: 'number', label: 'Expected height', default: 8, min: 1, max: 40, suffix: 'm' },
  },
  how: [
    'Trees start at one end of each row and are placed at your spacing. When rows are offset, every second row starts half a gap in so the trees fill each other’s spaces.',
    'As a rule of thumb, useful shelter reaches about ten times the height of the belt on the downwind side. A belt that lets some wind through works better than a solid wall.',
    'Check setbacks from power lines, roads and neighbours before you plant, and keep toxic species such as yew, oleander and tutu away from stock.',
  ],
  run({ length, rows, spacing, rowGap, offset, edge, spare, price, height }) {
    const full = floor(length / spacing) + 1;
    const shifted = floor((length - spacing / 2) / spacing) + 1;
    const second = offset ? shifted : full;
    const trees = Math.ceil(rows / 2) * full + Math.floor(rows / 2) * second;
    const buy = ceil(trees * (1 + spare / 100));
    const width = (rows - 1) * rowGap + edge * 2;
    return {
      results: [
        { label: 'Trees to buy', value: num(buy) },
        { label: 'Planting positions', value: num(trees) },
        { label: 'Cost', value: money(buy * price, 0) },
        { label: 'Width between fences', value: `${num(width)} m` },
        { label: 'Land used', value: `${num(width * length / 10_000)} ha` },
        { label: 'Shelter reaches about', value: `${num(height * 10)} m` },
      ],
    };
  },
});
