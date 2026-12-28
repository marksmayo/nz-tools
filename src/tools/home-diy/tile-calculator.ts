import { fixed, num, plural } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'tile-calculator',
  category: 'home-diy',
  title: 'Tile calculator',
  summary: 'Work out how many tiles, bags of adhesive and kilograms of grout you need for a floor, splashback or shower wall.',
  keywords: ['tile calculator nz', 'how many tiles do i need', 'grout calculator', 'tile adhesive calculator'],
  inputs: {
    length: { type: 'number', label: 'Length', default: 3, min: 0.1, max: 100, suffix: 'm' },
    width: { type: 'number', label: 'Width or height', default: 2, min: 0.1, max: 100, suffix: 'm' },
    tileL: { type: 'number', label: 'Tile length', default: 600, min: 10, max: 3000, suffix: 'mm' },
    tileW: { type: 'number', label: 'Tile width', default: 300, min: 10, max: 3000, suffix: 'mm' },
    tileT: { type: 'number', label: 'Tile thickness', default: 9, min: 2, max: 50, suffix: 'mm' },
    joint: { type: 'number', label: 'Grout joint', default: 3, min: 0.5, max: 30, suffix: 'mm' },
    waste: { type: 'number', label: 'Allowance for waste', default: 10, min: 0, max: 50, suffix: '%', help: 'Use more for diagonal patterns, small rooms and big tiles.' },
    adhesive: { type: 'number', label: 'Adhesive use', default: 4, min: 0.5, max: 15, suffix: 'kg a m²', help: 'Estimate. Big tiles and uneven floors need more. The bag gives the rate.' },
    bag: { type: 'number', label: 'Adhesive bag size', default: 20, min: 1, max: 50, suffix: 'kg' },
  },
  how: [
    'Tiles are the area divided by one tile plus its joint, then the waste allowance, rounded up.',
    'Grout per square metre is (tile length + width) / (length x width) x thickness x joint x 1.6 kg, with sizes in millimetres. It assumes joints filled to the full tile depth.',
  ],
  sources: ['building'],
  run({ length, width, tileL, tileW, tileT, joint, waste, adhesive, bag }) {
    const area = length * width;
    const extra = 1 + waste / 100;
    const tiles = up((area * 1e6 * extra) / ((tileL + joint) * (tileW + joint)));
    const grout = ((tileL + tileW) / (tileL * tileW)) * tileT * joint * 1.6 * area * extra;
    return {
      results: [
        { label: 'Tiles', value: num(tiles) },
        { label: 'Area', value: `${fixed(area)} m²` },
        { label: 'Tiles to buy by area', value: `${fixed((tiles * tileL * tileW) / 1e6)} m²` },
        { label: 'Adhesive', value: plural(up((area * adhesive) / bag), 'bag') },
        { label: 'Grout', value: `${fixed(grout, 1)} kg` },
      ],
      notes: ['Primer, waterproofing, trims and levelling clips are not included. Boxes hold whole numbers of tiles, so round up again to full boxes.', 'Work on a tiled wet-area shower usually needs a building consent. Ask your council before you start.'],
    };
  },
});
