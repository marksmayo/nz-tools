import { fixed, money, pct } from '../../lib/format';
import { sum } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'landlord-compliance-cost',
  category: 'renting',
  title: 'Healthy homes upgrade cost and payback',
  summary: 'Turn the cost of healthy homes upgrades into a weekly figure, and see how it compares with the rent.',
  keywords: ['healthy homes cost landlord', 'healthy homes upgrade cost nz', 'landlord compliance cost', 'heat pump rental payback'],
  inputs: {
    heating: { type: 'number', label: 'Heating', default: 3000, min: 0, max: 1_000_000, prefix: '$', help: 'All costs here are estimates. Replace them with your quotes.' },
    insulation: { type: 'number', label: 'Insulation', default: 2500, min: 0, max: 1_000_000, prefix: '$' },
    ventilation: { type: 'number', label: 'Kitchen and bathroom fans', default: 1200, min: 0, max: 1_000_000, prefix: '$' },
    moisture: { type: 'number', label: 'Drainage and ground moisture barrier', default: 900, min: 0, max: 1_000_000, prefix: '$' },
    draughts: { type: 'number', label: 'Draught stopping and assessment', default: 400, min: 0, max: 1_000_000, prefix: '$' },
    life: { type: 'number', label: 'Years the work lasts', default: 15, min: 1, max: 50, suffix: 'years' },
    rent: { type: 'number', label: 'Weekly rent', default: 600, min: 1, max: 100_000, prefix: '$' },
    increase: { type: 'number', label: 'Extra rent you expect because of the work', default: 10, min: 0, max: 10_000, prefix: '$', suffix: 'a week', help: 'Meeting the standards is required, so the rent may not change. Use 0 if so.' },
  },
  how: [
    'The total is spread evenly over the years the work lasts, with no interest. Payback is the total divided by a year of extra rent.',
    'Whether each cost is a repair you can claim straight away or an asset you depreciate is a tax question for an accountant. All private rentals have had to meet the healthy homes standards since 1 July 2025.',
  ],
  sources: ['tenancy'],
  run({ heating, insulation, ventilation, moisture, draughts, life, rent, increase }) {
    const items: [string, number][] = [
      ['Heating', heating], ['Insulation', insulation], ['Fans', ventilation], ['Moisture and drainage', moisture], ['Draughts and assessment', draughts],
    ];
    const total = sum(items.map(([, v]) => v));
    const weekly = total / life / 52;
    return {
      results: [
        { label: 'Weekly cost over its life', value: money(weekly) },
        { label: 'Total cost', value: money(total, 0) },
        { label: 'Share of the weekly rent', value: pct((weekly / rent) * 100, 1) },
        { label: 'Weeks of rent to cover it', value: fixed(total / rent, 1) },
        { label: 'Payback from extra rent', value: increase === 0 ? 'No extra rent entered' : `${fixed(total / (increase * 52), 1)} years` },
      ],
      tables: [{ caption: 'Cost by standard', head: ['Work', 'Cost', 'Per week'], rows: items.map(([n, v]) => [n, money(v, 0), money(v / life / 52)]) }],
    };
  },
});
