import { fixed, money, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'concrete-calculator',
  category: 'home-diy',
  title: 'Concrete calculator',
  summary: 'Work out cubic metres of concrete for a slab, path or post holes, with waste, bags to buy and bagged versus ready-mix cost.',
  keywords: ['concrete calculator nz', 'how many bags of concrete', 'concrete post holes calculator', 'concrete slab m3'],
  inputs: {
    shape: { type: 'select', label: 'Shape', options: { slab: 'Slab, path or footing', holes: 'Round post holes' }, default: 'slab' },
    length: { type: 'number', label: 'Length', default: 4, min: 0.1, max: 100, suffix: 'm', showIf: { field: 'shape', in: ['slab'] } },
    width: { type: 'number', label: 'Width', default: 3, min: 0.05, max: 100, suffix: 'm', showIf: { field: 'shape', in: ['slab'] } },
    thick: { type: 'number', label: 'Thickness', default: 100, min: 20, max: 2000, suffix: 'mm', showIf: { field: 'shape', in: ['slab'] } },
    holes: { type: 'number', label: 'Number of holes', default: 10, min: 1, max: 1000, integer: true, showIf: { field: 'shape', in: ['holes'] } },
    diameter: { type: 'number', label: 'Hole diameter', default: 300, min: 50, max: 2000, suffix: 'mm', showIf: { field: 'shape', in: ['holes'] } },
    depth: { type: 'number', label: 'Hole depth', default: 600, min: 50, max: 5000, suffix: 'mm', showIf: { field: 'shape', in: ['holes'] } },
    post: { type: 'number', label: 'Square post size', default: 100, min: 0, max: 600, suffix: 'mm', help: 'The post takes up some of the hole. Enter 0 to ignore it.', showIf: { field: 'shape', in: ['holes'] } },
    waste: { type: 'number', label: 'Allowance for waste', default: 10, min: 0, max: 50, suffix: '%' },
    bags: { type: 'number', label: '20 kg bags in a cubic metre', default: 108, min: 40, max: 200, help: 'Estimate. The bag shows how much it makes.' },
    bagPrice: { type: 'number', label: 'Price per bag', default: 10, min: 0, max: 200, prefix: '$', help: 'Estimate to replace.' },
    mixPrice: { type: 'number', label: 'Ready-mix price', default: 350, min: 0, max: 2000, prefix: '$', suffix: 'a m³', help: 'Estimate to replace. Small loads usually carry a short-load fee.' },
  },
  how: [
    'A slab is length x width x thickness. A round hole is pi x radius squared x depth, less the space the post takes up. The waste allowance covers spills and uneven ground.',
    'Bags are rounded up. Ready-mix cost is volume x the price you enter, with no delivery or pump fee.',
  ],
  sources: ['building'],
  run({ shape, length, width, thick, holes, diameter, depth, post, waste, bags, bagPrice, mixPrice }) {
    if (shape === 'holes' && post * post >= Math.PI * (diameter / 2) ** 2) throw new ToolError('The post is as big as the hole. Make the hole wider or the post smaller.');
    const net = shape === 'slab' ? (length * width * thick) / 1000
      : (holes * depth * (Math.PI * (diameter / 2) ** 2 - post * post)) / 1e9;
    const m3 = net * (1 + waste / 100);
    const count = up(m3 * bags);
    return {
      results: [
        { label: 'Concrete needed', value: `${fixed(m3)} m³` },
        { label: '20 kg bags', value: num(count) },
        { label: 'Cost in bags', value: money(count * bagPrice, 0) },
        { label: 'Cost as ready-mix', value: money(m3 * mixPrice, 0) },
        { label: 'Weight', value: `${fixed(m3 * 2.4, 1)} t` },
      ],
      notes: ['Reinforcing, basecourse, damp-proofing and formwork are not included. Slabs under buildings and driveways need the right thickness, strength and mesh, so check with your council, designer or supplier.', 'Wet concrete burns skin and eyes, and cutting it makes harmful dust. Wear gloves, eye protection and a mask.'],
    };
  },
});
