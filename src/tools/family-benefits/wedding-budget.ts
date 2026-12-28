import { sum } from '../../lib/family-benefits';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'wedding-budget',
  category: 'family-benefits',
  title: 'Wedding budget calculator',
  summary: 'Build a wedding budget from guest numbers and fixed costs, and see what each extra guest really adds.',
  keywords: ['wedding budget calculator nz', 'average wedding cost nz', 'wedding cost per guest', 'wedding budget planner'],
  inputs: {
    guests: { type: 'number', label: 'Guests', default: 80, min: 1, max: 2000, integer: true },
    food: { type: 'number', label: 'Food', default: 95, min: 0, max: 5000, prefix: '$', suffix: 'a guest', help: 'All costs are estimates to replace with quotes.' },
    drinks: { type: 'number', label: 'Drinks', default: 45, min: 0, max: 5000, prefix: '$', suffix: 'a guest' },
    hire: { type: 'number', label: 'Tables, chairs, stationery and favours', default: 20, min: 0, max: 5000, prefix: '$', suffix: 'a guest' },
    venue: { type: 'number', label: 'Venue', default: 5000, min: 0, max: 1_000_000, prefix: '$' },
    clothes: { type: 'number', label: 'Clothes, rings, hair and make-up', default: 5500, min: 0, max: 1_000_000, prefix: '$' },
    photos: { type: 'number', label: 'Photos and video', default: 4000, min: 0, max: 1_000_000, prefix: '$' },
    other: { type: 'number', label: 'Celebrant, licence, flowers, music and cake', default: 4500, min: 0, max: 1_000_000, prefix: '$' },
    buffer: { type: 'number', label: 'Allowance for surprises', default: 10, min: 0, max: 100, suffix: '%' },
    months: { type: 'number', label: 'Months to save', default: 12, min: 1, max: 120, integer: true, suffix: 'months' },
  },
  how: [
    'Costs per guest are multiplied by guest numbers and added to the fixed costs, then the allowance for surprises goes on top.',
    'Ask whether quotes include GST, service charges and public holiday rates. You also need a marriage licence from Births, Deaths and Marriages.',
  ],
  sources: ['govt'],
  run({ guests, food, drinks, hire, venue, clothes, photos, other, buffer, months }) {
    const up = 1 + buffer / 100;
    const head = food + drinks + hire;
    const total = (head * guests + venue + clothes + photos + other) * up;
    const items: [string, number][] = [
      ['Food', food * guests], ['Drinks', drinks * guests], ['Hire and favours', hire * guests], ['Venue', venue], ['Clothes and rings', clothes], ['Photos', photos], ['Everything else', other],
    ];
    return {
      results: [
        { label: 'Total budget', value: money(total, 0) },
        { label: 'Total cost per guest', value: money(total / guests, 0) },
        { label: 'Saved by inviting 10 fewer', value: money(head * Math.min(10, guests) * up, 0) },
        { label: 'Allowance for surprises', value: money(total - total / up, 0) },
        { label: 'Save each month', value: money(total / months, 0) },
      ],
      tables: [{
        caption: 'Budget before the allowance', head: ['Item', 'Cost'],
        rows: [...items, ['Total', sum(items.map(([, v]) => v))] as const].map(([n, v]) => [n, money(v, 0)]),
      }],
      charts: [{ type: 'bar', title: 'Where the money goes', labels: items.map(([n]) => n), format: 'money', series: [{ name: 'Cost', values: items.map(([, v]) => v) }] }],
    };
  },
});
