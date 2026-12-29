import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'feed-demand',
  category: 'farm-garden',
  title: 'Livestock feed demand',
  summary: 'Add up the dry matter your sheep, beef and dairy cattle eat each day and find the feed gap your supplement has to fill.',
  keywords: ['feed demand calculator nz', 'kg dm per day cow', 'how much does a ewe eat', 'feed budget calculator'],
  inputs: {
    cows: { type: 'number', label: 'Milking cows', default: 0, min: 0, max: 100_000, integer: true },
    cowKg: { type: 'number', label: 'Eaten per milking cow', default: 17, min: 1, max: 40, suffix: 'kg DM a day' },
    cattle: { type: 'number', label: 'Beef or dry cattle', default: 80, min: 0, max: 100_000, integer: true },
    cattleKg: { type: 'number', label: 'Eaten per beast', default: 9, min: 1, max: 40, suffix: 'kg DM a day' },
    sheep: { type: 'number', label: 'Sheep', default: 1200, min: 0, max: 1_000_000, integer: true },
    sheepKg: { type: 'number', label: 'Eaten per sheep', default: 1.3, min: 0.1, max: 10, suffix: 'kg DM a day', help: 'All intakes here are estimates to replace. Weight, growth and milk production change them a lot.' },
    supply: { type: 'number', label: 'Pasture and crop available', default: 1800, min: 0, max: 5_000_000, suffix: 'kg DM a day' },
    waste: { type: 'number', label: 'Supplement wasted', default: 15, min: 0, max: 80, suffix: '%' },
    days: { type: 'number', label: 'Period to budget for', default: 60, min: 1, max: 366, integer: true, suffix: 'days' },
  },
  how: [
    'Daily demand is animals times intake, added across classes. The gap is demand less the pasture and crop you have each day.',
    'Supplement to buy is the gap over the whole period, increased to cover the share that is trampled or spoiled.',
    'Intakes are your own estimates. Your vet or farm adviser can set targets for late pregnancy, lactation and growing stock.',
  ],
  run(v) {
    const rows = [
      { name: 'Milking cows', head: v.cows, kg: v.cows * v.cowKg },
      { name: 'Beef or dry cattle', head: v.cattle, kg: v.cattle * v.cattleKg },
      { name: 'Sheep', head: v.sheep, kg: v.sheep * v.sheepKg },
    ].filter((r) => r.head > 0);
    if (rows.length === 0) throw new ToolError('Enter at least one animal.');
    const demand = rows.reduce((t, r) => t + r.kg, 0);
    const gap = Math.max(0, demand - v.supply);
    return {
      results: [
        { label: 'Feed needed per day', value: `${num(demand, 0)} kg DM` },
        { label: 'Feed needed for the period', value: `${num(demand * v.days / 1000, 1)} t DM` },
        { label: 'Daily shortfall', value: `${num(gap, 0)} kg DM` },
        { label: 'Supplement to have on hand', value: `${num(gap * v.days / (1 - v.waste / 100) / 1000, 1)} t DM` },
      ],
      tables: [{ caption: 'Demand by class', head: ['Class', 'Head', 'kg DM a day'], rows: rows.map((r) => [r.name, num(r.head), num(r.kg, 0)]) }],
    };
  },
});
