import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'vehicle-km-claim',
  category: 'business',
  title: 'Vehicle kilometre claim calculator',
  summary: 'Work out your business vehicle claim with Inland Revenue’s tier 1 and tier 2 kilometre rates for petrol, diesel, hybrid and EV.',
  keywords: ['ird mileage rate 2026', 'kilometre rate nz', 'vehicle claim self employed', 'mileage calculator nz'],
  inputs: {
    type: { type: 'select', label: 'Vehicle', options: { petrol: 'Petrol', diesel: 'Diesel', hybrid: 'Petrol hybrid', electric: 'Electric' }, default: 'petrol' },
    total: { type: 'number', label: 'Total kilometres in the year', default: 18_000, min: 1, max: 500_000, suffix: 'km', help: 'Private and business together, from your odometer.' },
    business: { type: 'number', label: 'Business kilometres', default: 9_000, min: 0, max: 500_000, suffix: 'km', help: 'From your logbook. Driving from home to a regular workplace is private.' },
  },
  how: [
    'Tier 1 covers the first 14,000 km the vehicle travels in the year, private running included, and pays for fixed and running costs. Tier 2 covers running costs beyond that. Your business share applies to both.',
    'These are the 2025/26 income year rates. Inland Revenue sets each year’s rates after it ends, so check for new ones before filing.',
    'Keep a logbook for at least 90 days every three years. Employers can use tier 1 rates to repay staff tax free up to the business share of 14,000 km.',
  ],
  sources: ['ird-km'],
  run({ type, total, business }) {
    if (business > total) throw new ToolError('Business kilometres cannot be more than the total.');
    const { tierKm, [type]: rate } = RATES.kmRates;
    const share = business / total;
    const first = Math.min(total, tierKm) * share;
    const second = Math.max(0, total - tierKm) * share;
    const claim = first * rate.tier1 + second * rate.tier2;
    return {
      results: [
        { label: 'Claim for the year', value: money(claim) },
        { label: 'Business share', value: pct(share * 100, 1) },
        { label: 'Tier 1 part', value: money(first * rate.tier1) },
        { label: 'Tier 2 part', value: money(second * rate.tier2) },
        { label: 'Rates used', value: `${money(rate.tier1)} then ${money(rate.tier2)} a km` },
      ],
    };
  },
});
