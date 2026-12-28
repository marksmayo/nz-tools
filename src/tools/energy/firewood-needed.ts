import { WOOD, WOOD_NAMES } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'firewood-needed',
  category: 'energy',
  title: 'How much firewood do I need?',
  summary: 'Estimate the cubic metres of dry firewood and trailer loads to order for winter, from how often you light the fire.',
  keywords: ['how much firewood for winter nz', 'cubic metres of firewood', 'firewood trailer load'],
  inputs: {
    hours: { type: 'number', label: 'Hours burning', default: 6, min: 0.5, max: 24, suffix: 'hours a day' },
    days: { type: 'number', label: 'Days you light it', default: 120, min: 1, max: 366, integer: true, suffix: 'days' },
    output: { type: 'number', label: 'Average heat output', default: 5, min: 0.5, max: 40, suffix: 'kW', help: 'Usually about half the maximum on the burner label.' },
    efficiency: { type: 'number', label: 'Burner efficiency', default: 65, min: 5, max: 95, suffix: '%' },
    species: { type: 'select', label: 'Wood', options: WOOD_NAMES, default: 'pine' },
    trailer: { type: 'number', label: 'Trailer holds', default: 1.5, min: 0.1, max: 50, suffix: 'm³ thrown' },
    price: { type: 'number', label: 'Price a cubic metre', default: 150, min: 0, max: 2000, prefix: '$', help: 'Estimate. Prices vary by area and season.' },
  },
  how: [
    'Heat wanted is output times hours times days. Dividing by burner efficiency and by the heat in a cubic metre of dry wood gives the volume.',
    'Heat values come from NZ Tree Grower and are treated as loose thrown metres. Wet wood needs about 40% more.',
  ],
  sources: ['nzffa-firewood'],
  run({ hours, days, output, efficiency, species, trailer, price }) {
    const fuel = (output * hours * days) / (efficiency / 100);
    const m3 = fuel / WOOD[species];
    return {
      results: [
        { label: 'Firewood to order', value: `${num(m3, 1)} m³ thrown` },
        { label: 'Trailer loads', value: num(Math.ceil(m3 / trailer)) },
        { label: 'Cost for the winter', value: money(m3 * price, 0) },
        { label: 'Volume a week', value: `${num((m3 / days) * 7)} m³` },
        { label: 'Heat into the room', value: `${num(output * hours * days, 0)} kWh` },
      ],
      charts: [{
        type: 'bar', title: 'Volume needed by wood', labels: Object.values(WOOD_NAMES), unit: 'm³',
        series: [{ name: 'Thrown m³', values: Object.values(WOOD).map((k) => fuel / k) }],
      }],
      notes: ['Order in spring or early summer so the wood is dry by winter. Check local rules on burners and smoke.'],
    };
  },
});
