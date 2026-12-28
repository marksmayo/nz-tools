import { ceil } from '../../lib/farm-garden';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'silage-bales',
  category: 'farm-garden',
  title: 'Hay and silage bale calculator',
  summary: 'Work out the dry matter in hay, baleage or silage bales, how many days they will feed, and the real cost per kg of dry matter.',
  keywords: ['baleage kg dm per bale', 'hay bale calculator nz', 'how many bales of hay do i need', 'cost per kg dm'],
  inputs: {
    kind: { type: 'select', label: 'Feed', options: { hay: 'Hay', baleage: 'Baleage or silage' }, default: 'baleage' },
    hayDm: { type: 'number', label: 'Hay dry matter', default: 85, min: 50, max: 95, suffix: '%', showIf: { field: 'kind', in: ['hay'] } },
    baleageDm: { type: 'number', label: 'Baleage dry matter', default: 40, min: 15, max: 75, suffix: '%', help: 'DairyNZ’s guide figure for baleage is 35 to 40%. A feed test is better.', showIf: { field: 'kind', in: ['baleage'] } },
    weight: { type: 'number', label: 'Weight of one bale', default: 600, min: 5, max: 1500, suffix: 'kg', help: 'Weigh a few. Small square hay bales are often around 20 kg and round baleage 500 to 700 kg.' },
    bales: { type: 'number', label: 'Bales', default: 60, min: 1, max: 100_000, integer: true },
    price: { type: 'number', label: 'Price per bale', default: 100, min: 0, max: 5000, prefix: '$', help: 'An estimate to replace, delivered.' },
    waste: { type: 'number', label: 'Wasted when fed out', default: 15, min: 0, max: 80, suffix: '%' },
    head: { type: 'number', label: 'Animals', default: 80, min: 1, max: 100_000, integer: true },
    ration: { type: 'number', label: 'Fed to each animal', default: 5, min: 0.1, max: 40, suffix: 'kg DM a day' },
  },
  how: [
    'Dry matter in a bale is its weight times its dry matter percentage. The rest is water, so a heavy wet bale can hold less feed than a light dry one.',
    'Days of feed and cost per kilogram use only what stock eat, after your wastage figure. Bale weights are your estimate.',
  ],
  sources: ['dairynz'],
  run({ kind, hayDm, baleageDm, weight, bales, price, waste, head, ration }) {
    const dm = weight * (kind === 'hay' ? hayDm : baleageDm) / 100;
    const eaten = dm * (1 - waste / 100);
    const perDay = head * ration / eaten;
    return {
      results: [
        { label: 'Dry matter per bale', value: `${num(dm, 1)} kg DM` },
        { label: 'Total dry matter', value: `${num(dm * bales / 1000)} t DM` },
        { label: 'Days of feed', value: num(bales / perDay, 1) },
        { label: 'Bales per day', value: num(perDay) },
        { label: 'Cost per kg DM eaten', value: money(price / eaten) },
        { label: 'Bales for 100 days', value: num(ceil(perDay * 100)) },
      ],
      notes: ['Never put anyone under or beside a round bale that is not secured. Stacked and moving bales kill people on New Zealand farms.'],
    };
  },
});
