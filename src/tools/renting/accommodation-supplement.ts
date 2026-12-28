import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'accommodation-supplement',
  category: 'renting',
  title: 'Accommodation Supplement estimate',
  summary: 'Estimate your weekly Accommodation Supplement from your rent or board, entry threshold, area maximum and income.',
  keywords: ['accommodation supplement calculator', 'accommodation supplement nz how much', 'winz rent help', 'accommodation supplement rates 2026'],
  inputs: {
    type: { type: 'select', label: 'You pay', options: { rent: 'Rent', board: 'Board' }, default: 'rent' },
    cost: { type: 'number', label: 'Weekly rent or board', default: 350, min: 0, max: 100_000, prefix: '$', help: 'Only your share if you flat with others.' },
    counted: { type: 'number', label: 'Share of board that counts', default: 62, min: 0, max: 100, suffix: '%', help: 'An estimate to check with Work and Income. Board includes food and power, so only part counts.', showIf: { field: 'type', in: ['board'] } },
    entry: { type: 'number', label: 'Entry threshold', default: 93, min: 0, max: 10_000, prefix: '$', suffix: 'a week', help: '$93 is for a single person with no children on Jobseeker Support from 1 April 2026. Other households have a different threshold.' },
    max: { type: 'number', label: 'Maximum for your area', default: 165, min: 0, max: 10_000, prefix: '$', suffix: 'a week', help: 'An estimate for a single person in the dearest area. Replace it with the figure for your area and household from Work and Income.' },
    benefit: { type: 'checkbox', label: 'I get a main benefit', default: true },
    income: { type: 'number', label: 'Weekly income before tax', default: 900, min: 0, max: 100_000, prefix: '$', showIf: { field: 'benefit', in: ['false'] } },
    limit: { type: 'number', label: 'Income before the payment reduces', default: 750, min: 0, max: 100_000, prefix: '$', suffix: 'a week', help: 'An estimate to replace. It depends on your household.', showIf: { field: 'benefit', in: ['false'] } },
  },
  how: [
    'The supplement is 70% of housing costs above the entry threshold, up to the maximum for your area and household. If you are not on a benefit we take off 25 cents for each dollar of income over the limit you enter.',
    'Maximum rates rise by between $10 and $30 a week from 1 April 2027. Cash asset limits also apply, and social housing tenants cannot get it. Work and Income makes the decision, so treat this as a guide and apply if you are close.',
  ],
  sources: ['wi-benefits'],
  run({ type, cost, counted, entry, max, benefit, income, limit }) {
    const housing = type === 'board' ? (cost * counted) / 100 : cost;
    const formula = Math.max(0, housing - entry) * 0.7;
    const less = benefit ? 0 : Math.max(0, income - limit) * 0.25;
    const paid = Math.max(0, Math.min(formula, max) - less);
    return {
      results: [
        { label: 'Estimated weekly payment', value: money(paid) },
        { label: 'Housing cost that counts', value: money(housing) },
        { label: '70% of cost over the threshold', value: money(formula) },
        { label: 'Taken off for income', value: money(less) },
        { label: 'Housing cost left to pay', value: money(cost - paid) },
        { label: 'Held at the maximum', value: formula > max ? 'Yes' : 'No' },
      ],
    };
  },
});
