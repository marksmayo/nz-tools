import { fixed, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'gib-calculator',
  category: 'home-diy',
  title: 'Plasterboard (GIB) calculator',
  summary: 'Count the plasterboard sheets, screws, compound and tape for lining a room, with or without the ceiling.',
  keywords: ['gib calculator', 'how many gib sheets', 'plasterboard calculator nz', 'gib screws per sheet'],
  inputs: {
    length: { type: 'number', label: 'Room length', default: 4, min: 0.5, max: 50, suffix: 'm' },
    width: { type: 'number', label: 'Room width', default: 3, min: 0.5, max: 50, suffix: 'm' },
    height: { type: 'number', label: 'Wall height', default: 2.4, min: 1, max: 6, suffix: 'm' },
    openings: { type: 'number', label: 'Doors and windows', default: 4, min: 0, max: 200, suffix: 'm²', help: 'Total area to leave out.' },
    ceiling: { type: 'checkbox', label: 'Line the ceiling too', default: true },
    sheet: { type: 'select', label: 'Sheet length', options: { s2400: '2.4 m', s2700: '2.7 m', s3000: '3.0 m', s3600: '3.6 m', s4800: '4.8 m' }, default: 's2400' },
    waste: { type: 'number', label: 'Allowance for waste', default: 10, min: 0, max: 50, suffix: '%' },
    screws: { type: 'number', label: 'Screws per sheet', default: 32, min: 5, max: 100, help: 'Estimate. Bracing sheets need a set pattern from the maker.' },
    compound: { type: 'number', label: 'Jointing compound', default: 0.5, min: 0, max: 3, suffix: 'kg a m²', help: 'Estimate for a full stopped finish.' },
  },
  how: [
    'Sheets are 1.2 m wide. Wall area less openings, plus the ceiling if ticked, is increased for waste and divided by the area of one sheet.',
    'Counting by area is a buying guide. Longer sheets laid flat mean fewer joins, so sketch the layout before you order.',
  ],
  sources: ['building'],
  run({ length, width, height, openings, ceiling, sheet, waste, screws, compound }) {
    const walls = 2 * (length + width) * height - openings;
    if (walls <= 0) throw new ToolError('The openings are bigger than the walls. Check the room size and the area to leave out.');
    const area = walls + (ceiling ? length * width : 0);
    const metres = Number(sheet.slice(1)) / 1000;
    const sheets = up((area * (1 + waste / 100)) / (metres * 1.2));
    return {
      results: [
        { label: 'Sheets', value: num(sheets) },
        { label: 'Area to line', value: `${fixed(area, 1)} m²` },
        { label: 'Screws', value: num(sheets * screws) },
        { label: 'Compound', value: `${fixed(area * compound, 1)} kg` },
        { label: 'Joint tape, about', value: `${num(up(sheets * (metres + 1.2)))} m` },
      ],
      notes: ['Bathrooms need water-resistant board, and garages, shared walls and bracing walls may need special board and fixings. Replacing bracing board can need a consent, so check first.', 'Glue, cornice, trims and insulation are not included. Old plaster and textured ceilings can contain asbestos, so test before you disturb them.'],
    };
  },
});
