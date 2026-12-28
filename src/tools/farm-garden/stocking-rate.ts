import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'stocking-rate',
  category: 'farm-garden',
  title: 'Stocking rate calculator',
  summary: 'Work out head, stock units and liveweight per effective hectare, and how many animals would meet your target stocking rate.',
  keywords: ['stocking rate calculator nz', 'cows per hectare', 'stock units per hectare', 'effective hectares'],
  inputs: {
    area: { type: 'number', label: 'Total land area', default: 150, min: 0.1, max: 100_000, suffix: 'ha' },
    effective: { type: 'number', label: 'Share that is grazed', default: 90, min: 1, max: 100, suffix: '%', help: 'Leave out bush, races, buildings and retired land.' },
    head: { type: 'number', label: 'Animals', default: 380, min: 1, max: 1_000_000, integer: true },
    su: { type: 'number', label: 'Stock units per animal', default: 8.5, min: 0.1, max: 20, help: 'An estimate to replace. About 8.5 for a Friesian cow, 1 for a ewe.' },
    weight: { type: 'number', label: 'Average liveweight', default: 480, min: 1, max: 1500, suffix: 'kg' },
    target: { type: 'number', label: 'Target stocking rate', default: 2.8, min: 0.01, max: 200, suffix: 'head/ha' },
  },
  how: [
    'Effective hectares are the total area times the share that is grazed. Head, stock units and liveweight are each divided by effective hectares.',
    'A stocking rate only makes sense next to the feed you grow and buy. The same rate can be light on irrigated flats and heavy on dry hill country.',
  ],
  sources: ['beeflamb'],
  run({ area, effective, head, su, weight, target }) {
    const ha = area * effective / 100;
    const diff = Math.round(target * ha) - head;
    return {
      results: [
        { label: 'Stocking rate', value: `${num(head / ha)} head/ha` },
        { label: 'Stock units per hectare', value: `${num(head * su / ha, 1)} SU/ha` },
        { label: 'Liveweight per hectare', value: `${num(head * weight / ha, 0)} kg/ha` },
        { label: 'Effective area', value: `${num(ha, 1)} ha` },
        { label: 'To reach your target', value: diff === 0 ? 'You are on target' : diff > 0 ? `Room for ${num(diff)} more` : `${num(-diff)} fewer` },
      ],
    };
  },
});
