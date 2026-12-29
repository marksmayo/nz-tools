import { num, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'compost-ratio',
  category: 'farm-garden',
  title: 'Compost carbon to nitrogen ratio',
  summary: 'Mix lawn clippings, kitchen scraps, leaves and other greens and browns to hit a compost ratio of about 30 to 1.',
  keywords: ['compost ratio calculator', 'carbon to nitrogen ratio compost', 'green and brown compost mix', 'compost browns and greens'],
  inputs: {
    green: { type: 'number', label: 'Greens', default: 20, min: 0.1, max: 100_000, suffix: 'kg', help: 'Lawn clippings, kitchen scraps, manure.' },
    greenCn: { type: 'number', label: 'Carbon to nitrogen of greens', default: 17, min: 1, max: 60, suffix: 'to 1', help: 'Estimates: clippings 17, kitchen scraps 20, chicken manure 10, coffee grounds 20.' },
    greenWater: { type: 'number', label: 'Moisture in greens', default: 80, min: 0, max: 95, suffix: '%' },
    brown: { type: 'number', label: 'Browns', default: 5, min: 0, max: 100_000, suffix: 'kg', help: 'Dry leaves, straw, cardboard, sawdust.' },
    brownCn: { type: 'number', label: 'Carbon to nitrogen of browns', default: 60, min: 1, max: 1000, suffix: 'to 1', help: 'Estimates: dry leaves 60, straw 80, cardboard 350, sawdust 400.' },
    brownWater: { type: 'number', label: 'Moisture in browns', default: 15, min: 0, max: 95, suffix: '%' },
    target: { type: 'number', label: 'Target ratio', default: 30, min: 10, max: 60, suffix: 'to 1' },
  },
  how: [
    'Water is taken out first, because only dry material carries carbon and nitrogen. The mix ratio is total dry matter divided by the nitrogen each part brings, assuming greens and browns are equally rich in carbon.',
    'A ratio of about 25 to 35 heats up well. The advice allows 5 either side of your target. Too low and it smells of ammonia, too high and it breaks down slowly. All ratios are estimates, so adjust by smell, heat and feel.',
    'Handle compost with care: Legionella bacteria can live in it. Wear a mask and gloves, open bags away from your face, damp it down and wash your hands.',
  ],
  run({ green, greenCn, greenWater, brown, brownCn, brownWater, target }) {
    const dg = green * (1 - greenWater / 100);
    const dry = 1 - brownWater / 100;
    const db = brown * dry;
    const ratio = (dg + db) / (dg / greenCn + db / brownCn);
    if (target > greenCn && brownCn <= target) throw new ToolError('Your browns are not rich enough in carbon to reach the target. Use a browner material or a lower target.');
    const needed = target > greenCn ? dg * (target / greenCn - 1) / (1 - target / brownCn) / dry : 0;
    const water = (green * greenWater + brown * brownWater) / (green + brown);
    return {
      results: [
        { label: 'Your mix', value: `${num(ratio, 1)} to 1` },
        { label: 'What to do', value: ratio < target - 5 ? 'Add more browns' : ratio > target + 5 ? 'Add more greens' : 'Good balance' },
        { label: 'Browns for your target', value: `${num(needed, 1)} kg` },
        { label: 'Moisture of the mix', value: pct(water, 0) },
      ],
      notes: ['Compost works best at about 50 to 60% moisture, like a wrung-out sponge.'],
    };
  },
});
