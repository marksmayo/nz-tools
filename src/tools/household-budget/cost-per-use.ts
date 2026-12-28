import { money, num } from '../../lib/format';
import { cheaper } from '../../lib/household-budget';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'cost-per-use',
  category: 'household-budget',
  title: 'Cost per wear or use',
  summary: 'Compare a cheap buy with a dearer one by cost per wear or use, counting care, repairs and what you can resell it for.',
  keywords: ['cost per wear calculator', 'cost per use', 'is it worth buying quality', 'buy cheap buy twice'],
  inputs: {
    priceA: dollars('Item A: price', 60, { max: 1_000_000 }),
    usesA: whole('Item A: times you will use it', 40, { min: 1, max: 100_000 }),
    careA: dollars('Item A: care and repairs in total', 0, { max: 1_000_000 }),
    resaleA: dollars('Item A: resale value', 0, { max: 1_000_000 }),
    priceB: dollars('Item B: price', 280, { max: 1_000_000 }),
    usesB: whole('Item B: times you will use it', 300, { min: 1, max: 100_000 }),
    careB: dollars('Item B: care and repairs in total', 30, { max: 1_000_000 }),
    resaleB: dollars('Item B: resale value', 40, { max: 1_000_000 }),
  },
  how: [
    'Cost per use = (price + care and repairs - resale value) / times used. Once a week for three years is about 156 uses.',
    'Be honest about how often you will use it. The last result shows how many uses item B needs before it beats item A.',
  ],
  run({ priceA, usesA, careA, resaleA, priceB, usesB, careB, resaleB }) {
    const a = Math.max(0, priceA + careA - resaleA) / usesA;
    const netB = Math.max(0, priceB + careB - resaleB);
    const b = netB / usesB;
    return {
      results: [
        { label: 'Better value', value: cheaper(a, b, 'Item A', 'Item B') },
        { label: 'Item A per use', value: money(a) },
        { label: 'Item B per use', value: money(b) },
        { label: 'Uses for item B to match item A', value: a === 0 ? 'It cannot beat a free item' : num(Math.ceil(netB / a - 1e-9)) },
      ],
    };
  },
});
