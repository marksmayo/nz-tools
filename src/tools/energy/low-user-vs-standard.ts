import { dollars } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const THRESHOLD = { most: 8000, south: 9000 } as const;

export default defineTool({
  slug: 'low-user-vs-standard',
  category: 'energy',
  title: 'Low user or standard power plan',
  summary: 'See whether a low user or standard user power plan is cheaper for your home, with the break-even kWh a year.',
  keywords: ['low user power plan', 'low user vs standard user nz', '8000 kwh low user threshold'],
  inputs: {
    use: { type: 'number', label: 'Power used a year', default: 6000, min: 0, max: 100_000, suffix: 'kWh' },
    area: { type: 'select', label: 'Where you live', options: { most: 'Most of New Zealand', south: 'Lower South Island' }, default: 'most', help: 'The low user line is 8,000 kWh, or 9,000 kWh in the lower South Island.' },
    lowRate: { type: 'number', label: 'Low user unit rate', default: 34, min: 0, max: 200, suffix: 'c/kWh', help: 'Example prices with GST. Use quotes from your retailer.' },
    lowDaily: { type: 'number', label: 'Low user daily charge', default: 207, min: 0, max: 2000, suffix: 'c a day', help: 'Up to $1.80 a day plus GST from 1 April 2026.' },
    stdRate: { type: 'number', label: 'Standard unit rate', default: 30, min: 0, max: 200, suffix: 'c/kWh' },
    stdDaily: { type: 'number', label: 'Standard daily charge', default: 290, min: 0, max: 2000, suffix: 'c a day' },
  },
  how: [
    'A low user plan has a lower daily charge and a higher unit rate. The break-even is the daily charge saved over 365 days divided by the difference in unit rates.',
    'The capped low user daily charge has risen by 30c each April and reached $1.80 a day plus GST on 1 April 2026. The rules are due to end on 1 April 2027, after which retailers need not offer it.',
  ],
  sources: ['mbie-low-user'],
  run({ use, area, lowRate, lowDaily, stdRate, stdDaily }) {
    if (lowRate <= stdRate || lowDaily >= stdDaily) {
      throw new ToolError('A low user plan needs a higher unit rate and a lower daily charge than the standard plan. Check the prices are the right way round.');
    }
    const low = (kwh: number) => dollars(kwh, lowRate) + lowDaily * 3.65;
    const std = (kwh: number) => dollars(kwh, stdRate) + stdDaily * 3.65;
    const even = (365 * (stdDaily - lowDaily)) / (lowRate - stdRate);
    return {
      results: [
        { label: 'Cheaper plan', value: use <= even ? 'Low user' : 'Standard user' },
        { label: 'Yearly difference', value: money(Math.abs(low(use) - std(use)), 0) },
        { label: 'Break-even usage', value: `${num(even, 0)} kWh a year` },
        { label: 'Low user cost', value: money(low(use), 0) },
        { label: 'Standard cost', value: money(std(use), 0) },
        { label: 'Official low user line', value: `${use <= THRESHOLD[area] ? 'Under' : 'Over'} ${num(THRESHOLD[area])} kWh` },
      ],
      tables: [{
        caption: 'Yearly cost by usage', head: ['kWh a year', 'Low user', 'Standard'],
        rows: [4000, 6000, 8000, 9000, 10_000, 12_000].map((k) => [num(k), money(low(k), 0), money(std(k), 0)]),
      }],
      notes: ['Low user plans are for your main home. Holiday homes do not usually qualify.'],
    };
  },
});
