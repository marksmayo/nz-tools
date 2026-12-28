import { fixed, money, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'fence-calculator',
  category: 'home-diy',
  title: 'Fence materials calculator',
  summary: 'Work out posts, rails, palings, concrete and cost for a paling fence, and check whether its height needs a building consent.',
  keywords: ['fence calculator nz', 'how many palings do i need', 'fence cost per metre nz', 'paling fence materials'],
  inputs: {
    length: { type: 'number', label: 'Fence length', default: 20, min: 0.5, max: 5000, suffix: 'm', help: 'Leave out gates.' },
    height: { type: 'number', label: 'Fence height', default: 1.8, min: 0.3, max: 5, suffix: 'm' },
    spacing: { type: 'number', label: 'Post spacing', default: 2.4, min: 0.5, max: 5, suffix: 'm' },
    rails: { type: 'number', label: 'Rails', default: 3, min: 1, max: 6, integer: true },
    paling: { type: 'number', label: 'Paling width', default: 150, min: 50, max: 400, suffix: 'mm' },
    gap: { type: 'number', label: 'Gap between palings', default: 0, min: -40, max: 200, suffix: 'mm', help: 'Use a negative number for overlapping palings.' },
    hole: { type: 'number', label: 'Concrete per post hole', default: 0.04, min: 0, max: 1, suffix: 'm³', help: 'Estimate for a 300 mm hole 600 mm deep. Depth depends on wind and soil.' },
    cost: { type: 'number', label: 'Price for each metre of fence', default: 180, min: 0, max: 2000, prefix: '$', help: 'Estimate to replace with a quote or your own total.' },
  },
  how: [
    'Posts are the length divided by the spacing, rounded up, plus one end post. Rails run the full length. Palings are the length divided by paling width plus the gap.',
    'Fences up to 2.5 m high generally need no building consent. Pool fences always have their own rules, and district plans often set a lower height, commonly around 1.8 to 2 m.',
  ],
  sources: ['building'],
  run({ length, height, spacing, rails, paling, gap, hole, cost }) {
    const posts = up(length / spacing) + 1;
    return {
      results: [
        { label: 'Posts', value: num(posts) },
        { label: 'Rails', value: `${fixed(length * rails, 1)} m` },
        { label: 'Palings', value: num(up((length * 1000) / (paling + gap))) },
        { label: 'Concrete', value: `${fixed(posts * hole)} m³` },
        { label: 'Building consent', value: height > 2.5 ? 'Needed, over 2.5 m' : 'Usually not needed' },
        { label: 'Cost', value: money(length * cost, 0) },
      ],
      notes: ['This does not replace your district plan, covenants or pool fencing rules. Check them with the council first.', 'Under the Fencing Act neighbours usually share the cost of an adequate boundary fence, but you need to agree or serve a fencing notice before work starts.', 'Find buried pipes and cables before you dig. beforeUdig is a free service.'],
    };
  },
});
