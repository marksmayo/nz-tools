import { ceil } from '../../lib/farm-garden';
import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'electric-fence',
  category: 'farm-garden',
  title: 'Electric fence materials',
  summary: 'Count the wire, posts, insulators and energiser size for a permanent electric fence, for one side or a closed boundary.',
  keywords: ['electric fence calculator nz', 'how many fence posts do i need', 'fence wire calculator', 'energiser joules per km'],
  inputs: {
    length: { type: 'number', label: 'Fence length', default: 800, min: 1, max: 100_000, suffix: 'm' },
    closed: { type: 'checkbox', label: 'The fence joins up in a loop', default: false },
    strainers: { type: 'number', label: 'Strainer posts', default: 4, min: 2, max: 1000, integer: true, help: 'One at each end, corner and gateway side.' },
    spacing: { type: 'number', label: 'Gap between posts', default: 10, min: 1, max: 50, suffix: 'm' },
    wires: { type: 'number', label: 'Wires', default: 3, min: 1, max: 12, integer: true },
    coil: { type: 'number', label: 'Wire per coil', default: 650, min: 50, max: 2000, suffix: 'm', help: 'Check the label. Coil lengths vary with wire gauge.' },
    extra: { type: 'number', label: 'Extra wire for ties and joins', default: 5, min: 0, max: 50, suffix: '%' },
    joules: { type: 'number', label: 'Energiser output per km of fence', default: 1, min: 0.1, max: 20, suffix: 'J', help: 'A rule-of-thumb estimate. Follow the energiser maker’s chart, especially with heavy weed growth.' },
  },
  how: [
    'Strainers split the fence into straight sections of equal length. Each section gets enough intermediate posts that no gap is wider than you set.',
    'Every wire needs an insulator on each intermediate post and one at each end of every section.',
    'Leave gateways out of the length. The count does not include earth stakes, stays, joiners, lead-out cable or lightning protection. Electric fences beside public roads and paths need warning signs, so check your council’s rules.',
  ],
  run({ length, closed, strainers, spacing, wires, coil, extra, joules }) {
    if (closed && strainers < 3) throw new ToolError('A closed loop needs at least 3 strainer posts.');
    const sections = closed ? strainers : strainers - 1;
    const between = (ceil(length / sections / spacing) - 1) * sections;
    const wire = length * wires * (1 + extra / 100);
    return {
      results: [
        { label: 'Wire', value: `${num(wire, 0)} m` },
        { label: 'Coils to buy', value: num(ceil(wire / coil)) },
        { label: 'Intermediate posts', value: num(between) },
        { label: 'Strainer posts', value: num(strainers) },
        { label: 'Post insulators', value: num(between * wires) },
        { label: 'Strain insulators', value: num(sections * 2 * wires) },
        { label: 'Energiser size', value: `${num(length / 1000 * joules, 1)} J or more` },
      ],
    };
  },
});
