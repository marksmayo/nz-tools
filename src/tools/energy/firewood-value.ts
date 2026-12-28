import { WOOD, WOOD_NAMES } from '../../lib/energy';
import { fixed, money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'firewood-value',
  category: 'energy',
  title: 'Firewood value by species',
  summary: 'Compare firewood by what the heat costs per kWh: mānuka, gum, macrocarpa or pine, dry or still green.',
  keywords: ['best firewood nz', 'firewood price per m3', 'manuka vs pine firewood value'],
  inputs: {
    species: { type: 'select', label: 'Wood', options: { ...WOOD_NAMES, custom: 'Enter my own heat value' }, default: 'pine' },
    energy: { type: 'number', label: 'Heat value when dry', default: 1200, min: 100, max: 4000, suffix: 'kWh a m³', showIf: { field: 'species', in: ['custom'] } },
    price: { type: 'number', label: 'Price', default: 150, min: 0, max: 5000, prefix: '$' },
    volume: { type: 'number', label: 'Amount for that price', default: 1, min: 0.1, max: 100, suffix: 'm³ thrown' },
    dry: { type: 'select', label: 'Condition', options: { dry: 'Dry (under 25% moisture)', green: 'Green or wet' }, default: 'dry', help: 'Green wood is counted at 70% of its dry heat, an estimate.' },
    efficiency: { type: 'number', label: 'Burner efficiency', default: 65, min: 5, max: 95, suffix: '%', help: 'About 65% for a modern burner and 15% for an open fire.' },
  },
  how: [
    'The price is divided by the heat in the wood that reaches your room: volume times kWh a cubic metre times burner efficiency.',
    'Dry heat values are 1,860 kWh a cubic metre for mānuka, 1,270 for gum, 1,150 for macrocarpa and 1,091 for pine, from NZ Tree Grower. The article does not say how the wood was stacked, so we treat them as loose thrown metres.',
  ],
  sources: ['nzffa-firewood'],
  run({ species, energy, price, volume, dry, efficiency }) {
    const share = (efficiency / 100) * (dry === 'dry' ? 1 : 0.7);
    const kwh = species === 'custom' ? energy : WOOD[species];
    const heat = kwh * volume * share;
    const cents = (price / heat) * 100;
    return {
      results: [
        { label: 'Cost of useful heat', value: `${fixed(cents, 1)}c/kWh` },
        { label: 'Heat into the room', value: `${num(heat, 0)} kWh` },
        { label: 'Price a cubic metre', value: money(price / volume) },
      ],
      tables: [{
        caption: 'What each wood is worth for the same cost of heat', head: ['Wood', 'Fair price a m³'],
        rows: (Object.keys(WOOD) as (keyof typeof WOOD)[]).map((k) => [WOOD_NAMES[k], money(WOOD[k] * share * cents / 100, 0)]),
      }],
      notes: ['A thrown metre is loose in the trailer. A stacked metre holds roughly half as much wood again, so check which one is being sold. Never burn treated timber.'],
    };
  },
});
