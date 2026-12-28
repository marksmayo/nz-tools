import { fixed, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'brick-calculator',
  category: 'home-diy',
  title: 'Brick calculator',
  summary: 'Work out how many bricks and how much mortar you need for a garden wall or brick veneer, from the brick size and joint.',
  keywords: ['brick calculator nz', 'how many bricks per square metre', 'mortar calculator bricks', 'brick veneer quantity'],
  inputs: {
    length: { type: 'number', label: 'Wall length', default: 6, min: 0.1, max: 500, suffix: 'm' },
    height: { type: 'number', label: 'Wall height', default: 1.2, min: 0.1, max: 20, suffix: 'm' },
    openings: { type: 'number', label: 'Openings', default: 0, min: 0, max: 1000, suffix: 'm²' },
    brickL: { type: 'number', label: 'Brick length', default: 230, min: 50, max: 600, suffix: 'mm' },
    brickH: { type: 'number', label: 'Brick height', default: 76, min: 30, max: 400, suffix: 'mm' },
    brickW: { type: 'number', label: 'Brick depth, front to back', default: 70, min: 30, max: 400, suffix: 'mm' },
    joint: { type: 'number', label: 'Mortar joint', default: 10, min: 1, max: 30, suffix: 'mm' },
    skins: { type: 'select', label: 'Wall thickness', options: { one: 'One brick thick', two: 'Two bricks thick' }, default: 'one' },
    waste: { type: 'number', label: 'Allowance for waste', default: 5, min: 0, max: 50, suffix: '%' },
    bag: { type: 'number', label: 'Mortar made by one bag', default: 0.012, min: 0.001, max: 0.1, suffix: 'm³', help: 'Estimate for a 20 to 25 kg bag. The bag gives its own figure.' },
  },
  how: [
    'Bricks per square metre are 1 divided by the brick face plus its joint. A 230 x 76 mm brick with 10 mm joints comes to 48.4.',
    'Mortar is the wall volume not filled by bricks. It treats bricks as solid, so add more for cored or frogged bricks. Mortar between two skins is not included.',
  ],
  run({ length, height, openings, brickL, brickH, brickW, joint, skins, waste, bag }) {
    const area = length * height - openings;
    if (area <= 0) throw new ToolError('The openings are bigger than the wall. Check the sizes.');
    const each = 1e6 / ((brickL + joint) * (brickH + joint));
    const layers = skins === 'two' ? 2 : 1;
    const extra = layers * (1 + waste / 100);
    const mortar = area * (brickW / 1000) * (1 - (each * brickL * brickH) / 1e6) * extra;
    return {
      results: [
        { label: 'Bricks', value: num(up(area * each * extra)) },
        { label: 'Bricks per square metre', value: fixed(each * layers, 1) },
        { label: 'Wall area', value: `${fixed(area)} m²` },
        { label: 'Mortar', value: `${fixed(mortar, 3)} m³` },
        { label: 'Mortar bags', value: num(up(mortar / bag)) },
      ],
      notes: ['Footings, reinforcing, ties and capping are not included. Free-standing brick walls are dangerous in earthquakes, so ask an engineer about anything above knee height.'],
    };
  },
});
