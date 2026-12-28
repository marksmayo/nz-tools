import { dollars } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'power-plan-comparison',
  category: 'energy',
  title: 'Compare two power plans',
  summary: 'Compare the yearly cost of two power plans at your usage, including sign-up credits, and find the point where they cross.',
  keywords: ['compare power plans nz', 'should I switch power company', 'cheapest electricity plan'],
  inputs: {
    use: { type: 'number', label: 'Power used a year', default: 7000, min: 0, max: 200_000, suffix: 'kWh', help: 'Add up 12 months of bills. Around 7,000 kWh is typical.' },
    rateA: { type: 'number', label: 'Plan A unit rate', default: 33, min: 0, max: 200, suffix: 'c/kWh', help: 'Example prices: enter both plans with GST.' },
    dailyA: { type: 'number', label: 'Plan A daily charge', default: 207, min: 0, max: 2000, suffix: 'c a day' },
    rateB: { type: 'number', label: 'Plan B unit rate', default: 30, min: 0, max: 200, suffix: 'c/kWh' },
    dailyB: { type: 'number', label: 'Plan B daily charge', default: 260, min: 0, max: 2000, suffix: 'c a day' },
    credit: { type: 'number', label: 'Plan B sign-up credit', default: 0, min: 0, max: 5000, prefix: '$', help: 'Counted in the first year only.' },
  },
  how: [
    'Each plan costs its unit rate times your usage plus 365 daily charges. Any sign-up credit comes off Plan B in the first year.',
    'The crossover is the yearly usage where both plans cost the same, ignoring the credit.',
  ],
  run({ use, rateA, dailyA, rateB, dailyB, credit }) {
    const a = (kwh: number) => dollars(kwh, rateA) + dailyA * 3.65;
    const b = (kwh: number) => dollars(kwh, rateB) + dailyB * 3.65;
    const costA = a(use);
    const costB = b(use) - credit;
    const gap = Math.abs(costA - costB);
    const cross = (365 * (dailyB - dailyA)) / (rateA - rateB);
    const labels = Array.from({ length: 9 }, (_, i) => String(i * 2000));
    return {
      results: [
        { label: 'Better plan', value: gap < 0.005 ? 'Same cost' : `Plan ${costA < costB ? 'A' : 'B'}, by ${money(gap, 0)} a year` },
        { label: 'Plan A first year', value: money(costA, 0) },
        { label: 'Plan B first year', value: money(costB, 0) },
        { label: 'Plan B later years', value: money(b(use), 0) },
        { label: 'Crossover usage', value: Number.isFinite(cross) && cross > 0 ? `${num(cross, 0)} kWh a year` : 'None' },
      ],
      charts: [{
        type: 'line', title: 'Yearly cost by usage, without credits', labels, xLabel: 'kWh a year', format: 'money',
        series: [{ name: 'Plan A', values: labels.map((l) => a(Number(l))) }, { name: 'Plan B', values: labels.map((l) => b(Number(l))) }],
      }],
      notes: ['Check break fees, contract length and any prompt payment discount before you switch.'],
    };
  },
});
