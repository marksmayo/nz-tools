import { fixed, money, num, plural } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

const TARGET = { roof: 6.6, wall: 2 } as const;

export default defineTool({
  slug: 'insulation-calculator',
  category: 'home-diy',
  title: 'Insulation packs and R-value',
  summary: 'Work out how many packs of insulation you need, compare the R-value with your target, and see the heat you would lose.',
  keywords: ['insulation calculator nz', 'ceiling insulation packs', 'r value nz ceiling', 'insulation r6.6'],
  inputs: {
    goal: { type: 'select', label: 'Compare with', options: { roof: 'New home roof (R6.6)', wall: 'New home wall (R2.0)', own: 'My own target' }, default: 'roof' },
    target: { type: 'number', label: 'Target R-value', default: 2.9, min: 0.1, max: 15, help: 'Estimate. Rental minimums depend on your zone and are set by the healthy homes standards. Look yours up at Tenancy Services.', showIf: { field: 'goal', in: ['own'] } },
    area: { type: 'number', label: 'Area to insulate', default: 100, min: 1, max: 5000, suffix: 'm²' },
    framing: { type: 'number', label: 'Taken up by framing', default: 10, min: 0, max: 40, suffix: '%', help: 'Estimate. Enter 0 for a blanket laid over the joists.' },
    r: { type: 'number', label: 'R-value of each layer', default: 3.6, min: 0.1, max: 10 },
    layers: { type: 'number', label: 'Layers', default: 2, min: 1, max: 4, integer: true },
    pack: { type: 'number', label: 'Coverage per pack', default: 8, min: 0.5, max: 100, suffix: 'm²', help: 'Printed on the pack for that R-value.' },
    price: { type: 'number', label: 'Price per pack', default: 90, min: 0, max: 2000, prefix: '$', help: 'Estimate to replace.' },
  },
  how: [
    'Packs cover the area less framing, for each layer, rounded up. R-values of layers add together.',
    'R6.6 for roofs and R2.0 for walls are the schedule values in the fifth edition of H1/AS1, the same in all six climate zones. The sixth edition drops that schedule and uses whole-house calculation or modelling, so for a consent treat them as a guide only.',
    'Heat loss is area x temperature difference / R-value for a 15 °C difference. It ignores framing, gaps and draughts.',
  ],
  sources: ['building', 'tenancy'],
  run({ goal, target, area, framing, r, layers, pack, price }) {
    const want = goal === 'own' ? target : TARGET[goal];
    const total = r * layers;
    const packs = up((area * (1 - framing / 100) * layers) / pack);
    return {
      results: [
        { label: 'Packs to buy', value: plural(packs, 'pack') },
        { label: 'Total R-value', value: `R${fixed(total, 1)}` },
        { label: 'Against your target', value: total + 1e-9 >= want ? `Meets R${fixed(want, 1)}` : `Below R${fixed(want, 1)}` },
        { label: 'Cost', value: money(packs * price, 0) },
        { label: 'Heat loss at 15 °C difference', value: `${num((area * 15) / total, 0)} W` },
      ],
      notes: ['The Building Code looks at the construction R-value, which counts framing and linings and can be well below the product R-value.', 'Keep insulation clear of downlights, flues and roofing underlay. Foil insulation under floors must not be stapled in homes with wiring, because of the risk of electric shock.'],
    };
  },
});
