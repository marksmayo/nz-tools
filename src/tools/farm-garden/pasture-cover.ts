import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'pasture-cover',
  category: 'farm-garden',
  title: 'Pasture cover and feed supply',
  summary: 'See how many days of feed your pasture holds, from average cover, residual, growth rate and herd demand, with a cover forecast.',
  keywords: ['pasture cover calculator', 'kg dm per ha', 'days of feed ahead', 'average pasture cover nz', 'feed wedge'],
  inputs: {
    area: { type: 'number', label: 'Grazing area', default: 100, min: 0.1, max: 100_000, suffix: 'ha' },
    cover: { type: 'number', label: 'Average pasture cover', default: 2200, min: 500, max: 8000, suffix: 'kg DM/ha' },
    floor: { type: 'number', label: 'Lowest cover you will accept', default: 1800, min: 0, max: 6000, suffix: 'kg DM/ha' },
    growth: { type: 'number', label: 'Pasture growth', default: 35, min: 0, max: 200, suffix: 'kg DM/ha a day' },
    demand: { type: 'number', label: 'Pasture eaten by all stock', default: 4500, min: 1, max: 5_000_000, suffix: 'kg DM a day' },
  },
  how: [
    'Feed on hand is the cover above your lowest acceptable cover, times the area. Each day pasture growth is added and stock demand is taken off.',
    'The forecast assumes steady growth and demand and no trampling loss. Walk the farm often, because growth can halve within a week in dry or cold weather.',
  ],
  run({ area, cover, floor: low, growth, demand }) {
    if (cover <= low) throw new ToolError('Average cover must be higher than the lowest cover you will accept.');
    const change = growth - demand / area;
    const days = (cover - low) / -change;
    const steps = Array.from({ length: 31 }, (_, i) => i);
    return {
      results: [
        { label: 'Days of feed', value: change >= 0 ? 'Growth is meeting demand' : `${num(days, 1)} days` },
        { label: 'Feed on hand', value: `${num((cover - low) * area, 0)} kg DM` },
        { label: 'Daily change in cover', value: `${num(change, 1)} kg DM/ha` },
        { label: 'Growth needed to hold cover', value: `${num(demand / area, 1)} kg DM/ha a day` },
      ],
      charts: [{
        type: 'line', title: 'Average cover over the next 30 days', labels: steps.map(String), xLabel: 'Days from now', unit: 'kg DM/ha',
        series: [
          { name: 'Average cover', values: steps.map((d) => Math.max(0, cover + change * d)) },
          { name: 'Lowest you will accept', values: steps.map(() => low) },
        ],
      }],
    };
  },
});
