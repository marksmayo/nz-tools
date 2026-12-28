import { fixed } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Grams = a x cm^b */
const FISH = { snapper: [0.04467, 2.793], kahawai: [0.0236, 2.89], kingfish: [0.03651, 2.762], trout: [0.012, 3] } as const;

export default defineTool({
  slug: 'fish-weight-length',
  category: 'outdoors',
  title: 'Fish weight from length',
  summary: 'Estimate the weight of a snapper, kahawai, kingfish or trout from its length, so you can measure it and let it go.',
  keywords: ['fish weight from length', 'snapper weight calculator', 'kingfish length to weight', 'trout weight calculator nz'],
  inputs: {
    species: { type: 'select', label: 'Fish', options: { snapper: 'Snapper', kahawai: 'Kahawai', kingfish: 'Kingfish', trout: 'Trout', own: 'Another fish' }, default: 'snapper' },
    length: { type: 'number', label: 'Length', default: 50, min: 5, max: 200, suffix: 'cm', help: 'From the nose to the fork (V) of the tail.' },
    a: { type: 'number', label: 'Factor a', default: 0.02, min: 0.0001, max: 1, help: 'From a stock report or fish database, for grams and centimetres.', showIf: { field: 'species', in: ['own'] } },
    b: { type: 'number', label: 'Power b', default: 3, min: 2, max: 4, showIf: { field: 'species', in: ['own'] } },
    condition: { type: 'number', label: 'Allowance for fat or thin fish', default: 15, min: 0, max: 50, suffix: '%' },
  },
  how: [
    'Fish grow in a predictable shape, so weight in grams is a x length^b. The page uses a = 0.04467 and b = 2.793 for snapper, 0.0236 and 2.89 for kahawai, and 0.03651 and 2.762 for kingfish. Trout uses a fish in average condition (1.2).',
    'These factors are estimates that we could not confirm against a current New Zealand stock report. If you have a better pair, choose “Another fish” and enter them.',
  ],
  run({ species, length, a, b, condition }) {
    const [fa, fb] = species === 'own' ? [a, b] : FISH[species];
    const kg = (l: number) => (fa * l ** fb) / 1000;
    const w = kg(length);
    const steps = Array.from({ length: 9 }, (_, i) => Math.round(length * (0.6 + i * 0.1)));
    return {
      results: [
        { label: 'Estimated weight', value: `${fixed(w)} kg` },
        { label: 'In pounds', value: `${fixed(w / 0.45359237, 1)} lb` },
        { label: 'Likely range', value: `${fixed(w * (1 - condition / 100))} to ${fixed(w * (1 + condition / 100))} kg` },
      ],
      charts: [{ type: 'line', title: 'Weight by length', labels: steps.map(String), xLabel: 'Length (cm)', series: [{ name: 'Weight', values: steps.map(kg) }], unit: 'kg' }],
      notes: ['Spawning, season and food change how heavy a fish is for its length. Very small and very large fish are the least certain.', 'Do not use this for records or competitions, which need certified scales.'],
    };
  },
});
