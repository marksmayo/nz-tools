import { fixed, money, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'deck-calculator',
  category: 'home-diy',
  title: 'Deck timber calculator',
  summary: 'Work out decking boards, joists, screws and cost for a rectangular deck from its size, board width, gap and joist spacing.',
  keywords: ['deck calculator nz', 'how many decking boards', 'decking screws calculator', 'deck timber quantity'],
  inputs: {
    length: { type: 'number', label: 'Deck length (along the boards)', default: 5, min: 0.5, max: 50, suffix: 'm' },
    width: { type: 'number', label: 'Deck width (across the boards)', default: 3, min: 0.5, max: 50, suffix: 'm' },
    board: { type: 'number', label: 'Board width', default: 140, min: 40, max: 300, suffix: 'mm', help: 'Measured, not the nominal size. A 150 mm board is about 140 mm.' },
    gap: { type: 'number', label: 'Gap between boards', default: 4, min: 0, max: 20, suffix: 'mm', help: 'Follow the timber supplier, because wet boards shrink.' },
    spacing: { type: 'number', label: 'Joist spacing', default: 450, min: 200, max: 900, suffix: 'mm', help: 'Centre to centre. Check the most your board allows.' },
    waste: { type: 'number', label: 'Allowance for waste', default: 10, min: 0, max: 50, suffix: '%' },
    price: { type: 'number', label: 'Decking price', default: 12, min: 0, max: 200, prefix: '$', suffix: 'a lineal metre', help: 'Estimate to replace.' },
  },
  how: [
    'Rows of boards are the deck width divided by board width plus gap, rounded up. Joists run across the boards, one at each spacing plus one to finish.',
    'Two screws go in wherever a board crosses a joist. Waste is added to the boards and the screws.',
  ],
  sources: ['building'],
  run({ length, width, board, gap, spacing, waste, price }) {
    const rows = up((width * 1000 + gap) / (board + gap));
    const joists = up((length * 1000) / spacing) + 1;
    const lineal = rows * length * (1 + waste / 100);
    return {
      results: [
        { label: 'Decking to buy', value: `${fixed(lineal, 1)} m` },
        { label: 'Rows of boards', value: num(rows) },
        { label: 'Joists', value: `${num(joists)} at ${num(width)} m` },
        { label: 'Joist timber', value: `${fixed(joists * width, 1)} m` },
        { label: 'Screws', value: num(up(rows * joists * 2 * (1 + waste / 100))) },
        { label: 'Decking cost', value: money(lineal * price, 0) },
      ],
      notes: ['Bearers, piles, boundary joists, brackets, steps and handrails are not included. Joist and bearer sizes come from NZS 3604 or your designer.', 'Higher decks may need a building consent and a safety barrier. Check with your council before you start.'],
    };
  },
});
