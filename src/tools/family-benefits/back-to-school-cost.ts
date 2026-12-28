import { sum } from '../../lib/family-benefits';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'back-to-school-cost',
  category: 'family-benefits',
  title: 'Back-to-school cost calculator',
  summary: 'Add up uniform, shoes, stationery, device and donations for each child, and see what to save each week before term starts.',
  keywords: ['back to school costs nz', 'school uniform cost nz', 'school donations', 'back to school budget'],
  inputs: {
    children: { type: 'number', label: 'Children at school', default: 2, min: 1, max: 12, integer: true },
    uniform: { type: 'number', label: 'Uniform', default: 220, min: 0, max: 10_000, prefix: '$', suffix: 'each', help: 'All costs are estimates per child. Replace them with the list from your school.' },
    shoes: { type: 'number', label: 'Shoes and bag', default: 130, min: 0, max: 10_000, prefix: '$', suffix: 'each' },
    stationery: { type: 'number', label: 'Stationery', default: 80, min: 0, max: 10_000, prefix: '$', suffix: 'each' },
    device: { type: 'number', label: 'Laptop or tablet', default: 600, min: 0, max: 10_000, prefix: '$', suffix: 'each', help: 'Use 0 if you already have one.' },
    trips: { type: 'number', label: 'Camps, sport and trips', default: 120, min: 0, max: 10_000, prefix: '$', suffix: 'each' },
    donation: { type: 'number', label: 'School donation', default: 100, min: 0, max: 10_000, prefix: '$', suffix: 'each', help: 'Donations are voluntary. You can claim a tax credit of a third of what you give.' },
    weeks: { type: 'number', label: 'Weeks until you need it', default: 5, min: 1, max: 52, integer: true, suffix: 'weeks' },
  },
  how: [
    'Costs are added for each child and multiplied by the number of children. The donation tax credit is one third of donations, claimed from Inland Revenue after 31 March if you have a receipt.',
    'If you are struggling, ask the school about second-hand uniforms and Work and Income about help with school costs. You do not need to be on a benefit to ask.',
  ],
  sources: ['govt'],
  run({ children, uniform, shoes, stationery, device, trips, donation, weeks }) {
    const items: [string, number][] = [
      ['Uniform', uniform], ['Shoes and bag', shoes], ['Stationery', stationery], ['Device', device], ['Camps, sport and trips', trips], ['Donation', donation],
    ];
    const each = sum(items.map(([, v]) => v));
    const total = each * children;
    return {
      results: [
        { label: 'Total cost', value: money(total, 0) },
        { label: 'Cost per child', value: money(each, 0) },
        { label: 'Save each week', value: money(total / weeks) },
        { label: 'Donation tax credit to claim', value: money((donation * children) / 3) },
      ],
      tables: [{ caption: 'Costs', head: ['Item', 'Per child', 'All children'], rows: items.map(([n, v]) => [n, money(v, 0), money(v * children, 0)]) }],
    };
  },
});
