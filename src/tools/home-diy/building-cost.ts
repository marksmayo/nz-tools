import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Low and high rate per square metre, 2026 guides. */
const RATE = { average: [3236, 3236], group: [3000, 3800], architect: [3800, 5500], custom: [5500, 9000] } as const;

export default defineTool({
  slug: 'building-cost',
  category: 'home-diy',
  title: 'House building cost calculator',
  summary: 'Estimate the cost of building a new house in New Zealand by floor area and build level, with site works, fees and contingency.',
  keywords: ['cost to build a house nz', 'building cost per square metre nz', 'new build cost calculator', 'house build cost 2026'],
  inputs: {
    area: { type: 'number', label: 'Floor area', default: 150, min: 10, max: 2000, suffix: 'm²', help: 'Include the garage if it is part of the house.' },
    type: { type: 'select', label: 'Kind of build', options: { average: 'National average of consented homes ($3,236)', group: 'Group builder, turnkey ($3,000 to $3,800)', architect: 'Architect designed, mid-range ($3,800 to $5,500)', custom: 'High-end custom ($5,500 to $9,000)', own: 'I have a rate' }, default: 'group' },
    rate: { type: 'number', label: 'Rate per square metre', default: 3500, min: 100, max: 50000, prefix: '$', showIf: { field: 'type', in: ['own'] } },
    site: { type: 'number', label: 'Site works, driveway, fences and landscaping', default: 30, min: 0, max: 200, suffix: '% of the house', help: 'Estimate. One 2026 guide puts these at 30% to 50% more. Steep or soft sites cost more again.' },
    fees: { type: 'number', label: 'Design, consents and connections', default: 40000, min: 0, max: 2000000, prefix: '$', help: 'Estimate to replace.' },
    contingency: { type: 'number', label: 'Contingency', default: 10, min: 0, max: 50, suffix: '%' },
  },
  how: [
    'The house is floor area x the middle of the range for the kind of build you choose. Site works are added as a share of the house, then fees, then contingency on the lot.',
    'The $3,236 average is the consented value reported by Canstar in 2026. The other ranges are from a 2026 commercial guide and are estimates, not quotes or official figures. Consented values usually leave out some of the real cost.',
  ],
  sources: ['canstar-build', 'checkmybuilder'],
  run({ area, type, rate, site, fees, contingency }) {
    const [low, high] = type === 'own' ? [rate, rate] : RATE[type];
    const parts = (r: number) => {
      const house = area * r;
      const works = (house * site) / 100;
      const spare = ((house + works + fees) * contingency) / 100;
      return { house, works, spare, total: house + works + fees + spare };
    };
    const mid = parts((low + high) / 2);
    return {
      results: [
        { label: 'Likely total', value: money(mid.total, 0) },
        { label: 'Range', value: low === high ? 'One rate used' : `${money(parts(low).total, 0)} to ${money(parts(high).total, 0)}` },
        { label: 'House', value: money(mid.house, 0) },
        { label: 'Site works', value: money(mid.works, 0) },
        { label: 'Contingency in dollars', value: money(mid.spare, 0) },
        { label: 'All-in cost per square metre', value: money(mid.total / area, 0) },
      ],
      charts: [{ type: 'bar', title: 'Where the money goes', labels: ['House', 'Site works', 'Fees', 'Contingency'], format: 'money', series: [{ name: 'Cost', values: [mid.house, mid.works, fees, mid.spare].map(Math.round) }] }],
      notes: ['Land, finance costs, rent while you build, furniture and price rises are not included. Check that every quote includes GST.', 'Get at least two written quotes from licensed builders, and have a lawyer check the contract before you sign.'],
    };
  },
});
