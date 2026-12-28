import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const HUNGER = { light: 'Peckish', normal: 'Normal', big: 'Starving' } as const;
const FACTOR = { light: 0.7, normal: 1, big: 1.4 } as const;

export default defineTool({
  slug: 'fish-chips-order',
  category: 'food-cooking',
  title: 'Fish and chips order calculator',
  summary: 'How many scoops of chips and pieces of fish to order for your crew, with an estimate of what the order will cost.',
  keywords: ['how many scoops of chips per person', 'fish and chips order for 6', 'scoop of chips feeds', 'fish and chips cost nz'],
  inputs: {
    adults: { type: 'number', label: 'Adults', default: 2, min: 1, max: 200, integer: true },
    kids: { type: 'number', label: 'Kids', default: 2, min: 0, max: 200, integer: true },
    hunger: { type: 'select', label: 'How hungry', options: HUNGER, default: 'normal' },
    perScoop: { type: 'number', label: 'Adults one scoop feeds', default: 1.5, min: 0.5, max: 4, help: 'Estimate. Scoop sizes vary a lot, so ask your shop.' },
    fishPrice: { type: 'number', label: 'Price of a piece of fish', default: 4.5, min: 0, max: 50, prefix: '$', help: 'Estimate. Check your local menu.' },
    chipsPrice: { type: 'number', label: 'Price of a scoop', default: 5, min: 0, max: 50, prefix: '$', help: 'Estimate. Check your local menu.' },
    extras: { type: 'number', label: 'Extras in total', default: 0, min: 0, max: 5_000, prefix: '$', help: 'Sauce, hot dogs, pineapple rings, paua fritters.' },
  },
  how: [
    'A child counts as half an adult for chips. Chips are rounded up to the next half scoop. Fish is one piece for each adult, and one for every two kids, scaled by how hungry you are and rounded up.',
    'There is no standard scoop in New Zealand, and prices differ between shops, so replace the estimates with your local ones.',
  ],
  run({ adults, kids, hunger, perScoop, fishPrice, chipsPrice, extras }) {
    const eaters = (adults + kids / 2) * FACTOR[hunger];
    const scoops = Math.ceil(Number(((eaters / perScoop) * 2).toFixed(6))) / 2;
    const fish = Math.ceil(Number(eaters.toFixed(6)));
    const cost = scoops * chipsPrice + fish * fishPrice + extras;
    return {
      results: [
        { label: 'Scoops of chips', value: num(scoops) },
        { label: 'Pieces of fish', value: num(fish) },
        { label: 'Estimated cost', value: money(cost) },
        { label: 'Cost per person', value: money(cost / (adults + kids)) },
      ],
    };
  },
});
