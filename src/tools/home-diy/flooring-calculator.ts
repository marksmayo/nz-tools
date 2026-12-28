import { fixed, money, num, plural } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'flooring-calculator',
  category: 'home-diy',
  title: 'Flooring calculator',
  summary: 'Work out packs of laminate, vinyl plank or timber flooring for a room, with cutting waste, edging and total cost.',
  keywords: ['flooring calculator nz', 'laminate flooring packs', 'vinyl plank calculator', 'how much flooring do i need'],
  inputs: {
    length: { type: 'number', label: 'Room length', default: 5, min: 0.5, max: 100, suffix: 'm' },
    width: { type: 'number', label: 'Room width', default: 4, min: 0.5, max: 100, suffix: 'm' },
    extra: { type: 'number', label: 'Extra area', default: 0, min: 0, max: 1000, suffix: 'm²', help: 'Wardrobes, hallways and bays.' },
    waste: { type: 'number', label: 'Allowance for waste', default: 10, min: 0, max: 50, suffix: '%', help: 'Use about 10% for straight laying and 15% for diagonal or herringbone.' },
    pack: { type: 'number', label: 'Coverage per pack', default: 2.2, min: 0.2, max: 20, suffix: 'm²' },
    price: { type: 'number', label: 'Price per pack', default: 110, min: 0, max: 5000, prefix: '$', help: 'Estimate to replace.' },
    doors: { type: 'number', label: 'Door openings', default: 1, min: 0, max: 20, integer: true, help: 'Each takes 0.8 m off the edging.' },
  },
  how: [
    'Room area plus extra area is increased by the waste allowance, then divided by what one pack covers and rounded up.',
    'Edging is the distance around the main room less 0.8 m for each door.',
  ],
  run({ length, width, extra, waste, pack, price, doors }) {
    const area = length * width + extra;
    const packs = up((area * (1 + waste / 100)) / pack);
    return {
      results: [
        { label: 'Packs to buy', value: plural(packs, 'pack') },
        { label: 'Floor area', value: `${fixed(area, 1)} m²` },
        { label: 'Area bought', value: `${fixed(packs * pack, 1)} m²` },
        { label: 'Edging', value: `${num(Math.max(0, 2 * (length + width) - doors * 0.8), 1)} m` },
        { label: 'Flooring cost', value: money(packs * price) },
        { label: 'Cost per square metre of floor', value: money((packs * price) / area) },
      ],
      notes: ['Underlay, levelling, glue and labour are not included.', 'Keep a spare pack for repairs. Check the floor is dry enough, and leave the expansion gap the maker asks for.'],
    };
  },
});
