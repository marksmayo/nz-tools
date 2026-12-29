import { money, num } from '../../lib/format';
import { parseRows, sum } from '../../lib/renting';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'flat-rent-split',
  category: 'renting',
  title: 'Split rent by room size',
  summary: 'Work out a fair rent for each bedroom from its size, with the lounge, kitchen and other shared space split evenly per person.',
  keywords: ['split rent by room size', 'fair rent split calculator', 'flat rent calculator nz', 'flatting room rent'],
  inputs: {
    rent: { type: 'number', label: 'Total weekly rent', default: 750, min: 1, max: 100_000, prefix: '$' },
    shared: { type: 'number', label: 'Shared space', default: 50, min: 0, max: 5000, suffix: 'm²', help: 'Lounge, kitchen, bathrooms and hallways everyone uses.' },
    rooms: { type: 'textarea', label: 'Bedrooms', default: 'Big room, 16, 2\nMiddle room, 12, 1\nSmall room, 9, 1', help: 'One per line: room name, size in m², number of people.' },
  },
  how: [
    'Rent is spread over the whole floor area. Each room pays for its own square metres, and the cost of the shared space is divided by the number of people living there.',
    'Nothing here is binding: flatmates can agree on any split. Sun, ensuites and car parks are worth an extra few dollars that floor area does not show.',
  ],
  run({ rent, shared, rooms }) {
    const rows = parseRows(rooms, 2, 'Big room, 16, 2');
    const area = shared + sum(rows.map((r) => r.values[0]));
    const people = sum(rows.map((r) => r.values[1]));
    if (area === 0 || people === 0) throw new ToolError('Add at least one bedroom with a size and someone living in it.');
    const perM2 = rent / area;
    const perHead = (shared * perM2) / people;
    const pays = rows.map((r) => r.values[0] * perM2 + r.values[1] * perHead);
    return {
      results: [
        ...rows.map((r, i) => ({ label: `${r.name} pays`, value: money(pays[i]) })),
        { label: 'Shared space cost per person', value: money(perHead) },
      ],
      tables: [{
        caption: 'Weekly rent by room', head: ['Room', 'Size', 'People', 'Room pays', 'Each person pays'],
        rows: rows.map((r, i) => [r.name, `${num(r.values[0])} m²`, num(r.values[1]), money(pays[i]), r.values[1] === 0 ? 'Nobody' : money(pays[i] / r.values[1])]),
      }],
      notes: rows.some((r) => r.values[1] === 0) ? ['A room with nobody in it still has rent to pay. Agree how to share it, or leave the room out and count it as shared space.'] : [],
    };
  },
});
