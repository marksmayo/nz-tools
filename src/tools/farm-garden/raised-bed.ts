import { ceil } from '../../lib/farm-garden';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'raised-bed',
  category: 'farm-garden',
  title: 'Raised garden bed soil calculator',
  summary: 'Work out the litres of garden mix to fill raised beds, how many bags that is, and whether bulk soil by the cube is cheaper.',
  keywords: ['raised bed soil calculator', 'how many bags of garden mix', 'litres of soil raised garden', 'cubic metre of garden mix'],
  inputs: {
    beds: { type: 'number', label: 'Beds', default: 1, min: 1, max: 1000, integer: true },
    length: { type: 'number', label: 'Inside length', default: 2, min: 0.1, max: 100, suffix: 'm' },
    width: { type: 'number', label: 'Inside width', default: 1, min: 0.1, max: 100, suffix: 'm' },
    depth: { type: 'number', label: 'Soil depth', default: 30, min: 1, max: 200, suffix: 'cm' },
    settle: { type: 'number', label: 'Extra for settling', default: 10, min: 0, max: 50, suffix: '%' },
    bag: { type: 'number', label: 'Bag size', default: 40, min: 5, max: 1000, suffix: 'L' },
    bagPrice: { type: 'number', label: 'Price per bag', default: 12, min: 0, max: 1000, prefix: '$', help: 'An estimate to replace.' },
    bulkPrice: { type: 'number', label: 'Bulk price', default: 90, min: 0, max: 2000, prefix: '$', suffix: 'per m³', help: 'An estimate to replace with your landscape yard’s price.' },
    delivery: { type: 'number', label: 'Bulk delivery', default: 60, min: 0, max: 5000, prefix: '$' },
  },
  how: [
    'Volume is length times width times depth, plus an allowance for settling. One cubic metre is 1,000 litres.',
    'Filling the bottom third with prunings, leaves or untreated wood saves soil in deep beds, but expect it to sink over the first year.',
    'Garden mix and potting mix can carry Legionella. Wear a mask and gloves, wet the mix and wash your hands. Use untreated timber or a liner for food beds if you are unsure what the wood was treated with.',
  ],
  run({ beds, length, width, depth, settle, bag, bagPrice, bulkPrice, delivery }) {
    const litres = beds * length * width * depth * 10 * (1 + settle / 100);
    const bags = ceil(litres / bag);
    const bagged = bags * bagPrice;
    const bulk = litres / 1000 * bulkPrice + delivery;
    return {
      results: [
        { label: 'Soil needed', value: `${num(litres, 0)} L` },
        { label: 'Cubic metres', value: `${num(litres / 1000)} m³` },
        { label: 'Bags', value: num(bags) },
        { label: 'Cost in bags', value: money(bagged) },
        { label: 'Cost in bulk', value: money(bulk) },
        { label: 'Cheaper option', value: bagged <= bulk ? 'Bags' : 'Bulk delivery' },
      ],
    };
  },
});
