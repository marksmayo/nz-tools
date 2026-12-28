import { fixed, money, num, pct } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'carpet-calculator',
  category: 'home-diy',
  title: 'Carpet calculator: broadloom metres',
  summary: 'Work out how many metres of 3.66 m wide carpet a room needs, which way to run it for the least waste, and what it costs.',
  keywords: ['carpet calculator nz', 'broadloom metres', 'carpet 3.66m wide calculator', 'how much carpet do i need'],
  inputs: {
    length: { type: 'number', label: 'Room length', default: 5, min: 0.5, max: 50, suffix: 'm', help: 'Measure into doorways and wardrobes.' },
    width: { type: 'number', label: 'Room width', default: 3.4, min: 0.5, max: 50, suffix: 'm' },
    roll: { type: 'number', label: 'Carpet roll width', default: 3.66, min: 1, max: 5, suffix: 'm', help: '3.66 m (12 feet) is the usual width.' },
    trim: { type: 'number', label: 'Trimming allowance for each length', default: 0.1, min: 0, max: 1, suffix: 'm' },
    price: { type: 'number', label: 'Carpet price', default: 150, min: 0, max: 2000, prefix: '$', suffix: 'a broadloom metre', help: 'Estimate to replace. A broadloom metre is 1 m off the roll, or 3.66 m² of carpet.' },
    fit: { type: 'number', label: 'Underlay and laying', default: 25, min: 0, max: 500, prefix: '$', suffix: 'a m² of floor', help: 'Estimate to replace.' },
  },
  how: [
    'Carpet comes off a fixed-width roll. The page tries running it along the room and across it, counts how many full widths are needed, and picks the way that uses less.',
    'Real layouts sometimes cut a narrow strip into shorter pieces to save carpet. A fitter can plan that.',
  ],
  run({ length, width, roll, trim, price, fit }) {
    const lay = (along: number, across: number) => {
      const strips = up(across / roll);
      return { strips, metres: strips * (along + trim) };
    };
    const [a, b] = [lay(length, width), lay(width, length)];
    const best = b.metres < a.metres ? b : a;
    const area = length * width;
    return {
      results: [
        { label: 'Carpet needed', value: `${fixed(best.metres)} broadloom m` },
        { label: 'Run the carpet', value: best === a ? 'Along the length' : 'Across the width' },
        { label: 'Widths side by side', value: num(best.strips) },
        { label: 'Carpet area bought', value: `${fixed(best.metres * roll, 1)} m²` },
        { label: 'Offcuts', value: pct((1 - area / (best.metres * roll)) * 100, 0) },
        { label: 'Total cost', value: money(best.metres * price + area * fit, 0) },
      ],
      notes: ['Pile should run the same way in rooms that join, which can rule out the cheaper direction. Patterned carpet needs more for matching.'],
    };
  },
});
