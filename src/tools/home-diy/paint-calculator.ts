import { fixed, money, plural } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'paint-calculator',
  category: 'home-diy',
  title: 'Paint calculator',
  summary: 'Work out how many litres of paint and how many cans you need for a room, allowing for doors, windows, ceiling and coats.',
  keywords: ['paint calculator nz', 'how much paint do i need', 'litres of paint per square metre', 'paint for a room'],
  inputs: {
    length: { type: 'number', label: 'Room length', default: 4.5, min: 0.5, max: 50, suffix: 'm' },
    width: { type: 'number', label: 'Room width', default: 3.6, min: 0.5, max: 50, suffix: 'm' },
    height: { type: 'number', label: 'Wall height', default: 2.4, min: 1, max: 10, suffix: 'm' },
    doors: { type: 'number', label: 'Doors', default: 1, min: 0, max: 20, integer: true, help: 'Each takes off 1.6 square metres.' },
    windows: { type: 'number', label: 'Windows', default: 2, min: 0, max: 40, integer: true, help: 'Each takes off 1.5 square metres.' },
    ceiling: { type: 'checkbox', label: 'Paint the ceiling too', default: false },
    coats: { type: 'number', label: 'Coats', default: 2, min: 1, max: 5, integer: true },
    spread: { type: 'number', label: 'Coverage', default: 14, min: 2, max: 25, suffix: 'm² a litre', help: 'Printed on the can. Rough or bare surfaces and sealers cover less.' },
    can: { type: 'number', label: 'Can size', default: 4, min: 0.25, max: 20, suffix: 'litres' },
    price: { type: 'number', label: 'Price per can', default: 95, min: 0, max: 2000, prefix: '$', help: 'Estimate to replace.' },
  },
  how: [
    'Wall area is the distance around the room multiplied by the height, less doors and windows. The ceiling is length x width.',
    'Litres are area x coats divided by the coverage on the can. Cans are rounded up.',
  ],
  run({ length, width, height, doors, windows, ceiling, coats, spread, can, price }) {
    const walls = 2 * (length + width) * height - doors * 1.6 - windows * 1.5;
    if (walls <= 0) throw new ToolError('The doors and windows are bigger than the walls. Check the room size and the number of openings.');
    const area = walls + (ceiling ? length * width : 0);
    const litres = (area * coats) / spread;
    const cans = up(litres / can);
    return {
      results: [
        { label: 'Paint needed', value: `${fixed(litres, 1)} L` },
        { label: 'Cans to buy', value: plural(cans, 'can') },
        { label: 'Area to paint', value: `${fixed(area, 1)} m²` },
        { label: 'Left over', value: `${fixed(cans * can - litres, 1)} L` },
        { label: 'Cost', value: money(cans * price) },
      ],
      notes: ['Primer, sealer, trim and doors are not included. Ceiling paint is usually a separate can, so run it on its own if you are using two paints.', 'Paint in homes from before the 1980s can contain lead. Test it before sanding.'],
    };
  },
});
