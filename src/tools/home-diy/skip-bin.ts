import { fixed, money, num, plural } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

const BINS = [3, 4.5, 6, 9] as const;
/** Tonnes in a loose cubic metre. Estimates. */
const WEIGHT = { general: 0.25, green: 0.2, reno: 0.4, heavy: 1.4 } as const;

export default defineTool({
  slug: 'skip-bin',
  category: 'home-diy',
  title: 'Skip bin size calculator',
  summary: 'Compare skip bin sizes for your rubbish by volume and weight, and find the cheapest mix that will hold it all.',
  keywords: ['skip bin size nz', 'skip bin cost', 'what size skip do i need', 'skip hire calculator'],
  inputs: {
    volume: { type: 'number', label: 'Loose waste', default: 5, min: 0.1, max: 100, suffix: 'm³', help: 'A standard trailer level with the sides is about 0.75 m³. A full wheelie bin is about 0.24 m³.' },
    type: { type: 'select', label: 'Kind of waste', options: { general: 'Household clear-out', green: 'Garden waste', reno: 'Renovation: timber, plasterboard, carpet', heavy: 'Soil, concrete, bricks or tiles' }, default: 'general' },
    limit: { type: 'number', label: 'Weight limit per bin', default: 4, min: 0.5, max: 20, suffix: 'tonnes', help: 'Estimate. Ask the hire company.' },
    p3: { type: 'number', label: 'Price of a 3 m³ bin', default: 300, min: 1, max: 5000, prefix: '$', help: 'All four prices are estimates to replace with quotes.' },
    p45: { type: 'number', label: 'Price of a 4.5 m³ bin', default: 380, min: 1, max: 5000, prefix: '$' },
    p6: { type: 'number', label: 'Price of a 6 m³ bin', default: 460, min: 1, max: 5000, prefix: '$' },
    p9: { type: 'number', label: 'Price of a 9 m³ bin', default: 620, min: 1, max: 5000, prefix: '$' },
  },
  how: [
    'For each size, the number of bins is what the volume needs or what the weight needs, whichever is more. The cheapest total wins, and a tie goes to the smaller bin.',
    'Weights are typical estimates for loose waste: 0.25 tonnes a cubic metre for household, 0.2 for garden, 0.4 for renovation and 1.4 for soil and rubble.',
  ],
  run({ volume, type, limit, p3, p45, p6, p9 }) {
    const tonnes = volume * WEIGHT[type];
    const prices = [p3, p45, p6, p9];
    const options = BINS.map((size, i) => {
      const count = Math.max(up(volume / size), up(tonnes / limit));
      return { size, count, cost: count * prices[i] };
    });
    const best = options.reduce((a, b) => (b.cost < a.cost ? b : a));
    return {
      results: [
        { label: 'Cheapest choice', value: `${plural(best.count, 'bin')} of ${best.size} m³` },
        { label: 'Cost', value: money(best.cost, 0) },
        { label: 'Weight of your waste', value: `${fixed(tonnes, 1)} t` },
        { label: 'Space left', value: `${fixed(best.count * best.size - volume, 1)} m³` },
        { label: 'Cost per cubic metre of waste', value: money(best.cost / volume, 0) },
      ],
      tables: [{ caption: 'Every size compared', head: ['Bin size', 'Bins', 'Total cost'], rows: options.map((o) => [`${o.size} m³`, num(o.count), money(o.cost, 0)]) }],
      notes: ['Waste must not sit above the rim. Many companies only allow soil and concrete in small bins, and some charge by weight, so ask first.', 'Asbestos, paint, batteries, gas bottles, tyres, fridges and chemicals are not allowed. A bin on the road or berm may need council permission.'],
    };
  },
});
