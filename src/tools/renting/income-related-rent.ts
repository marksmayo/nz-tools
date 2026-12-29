import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'income-related-rent',
  category: 'renting',
  title: 'Income-related rent estimate',
  summary: 'Estimate social housing rent from your after-tax income, now at 25% and at the new 30% minimum that starts to apply from April 2027.',
  keywords: ['income related rent nz', 'kainga ora rent calculator', 'social housing rent 25 percent', 'state house rent calculator'],
  inputs: {
    income: { type: 'number', label: 'Household income after tax', default: 650, min: 1, max: 100_000, prefix: '$', suffix: 'a week' },
    threshold: { type: 'number', label: 'Income threshold', default: 555.15, min: 0, max: 100_000, prefix: '$', suffix: 'a week', help: 'An estimate to replace. This is the weekly NZ Super rate for one person living alone. Families and couples have a higher threshold, so ask Work and Income for yours.' },
    market: { type: 'number', label: 'Market rent for the home', default: 600, min: 1, max: 100_000, prefix: '$', suffix: 'a week' },
    rate: { type: 'select', label: 'Rent is for', options: { '25': 'Now (25%)', '30': 'After your first review from 1 April 2027 (30%)' }, default: '25' },
  },
  how: [
    'Rent is 25% of after-tax income up to the threshold plus 50% of anything above it, and never more than market rent. The minimum rises to 30% from 1 April 2027 under Budget 2026. It reaches you at your next yearly review or change in circumstances after that date, whichever comes first.',
    'We assume the 50% part and the threshold stay the same after that change. The official assessment also decides which income counts, including income from other adults, so only Work and Income can give you the exact rent.',
  ],
  sources: ['msd-housing-contribution', 'wi-super'],
  run({ income, threshold, market, rate }) {
    const at = (share: number) => Math.min(market, Math.min(income, threshold) * share + Math.max(0, income - threshold) * 0.5);
    const rent = at(Number(rate) / 100);
    return {
      results: [
        { label: 'Estimated weekly rent', value: money(rent) },
        { label: 'Share of income', value: pct((rent / income) * 100, 1) },
        { label: 'Below market rent by', value: money(market - rent) },
        { label: 'Weekly change at the 30% rate', value: money(at(0.3) - at(0.25)) },
      ],
    };
  },
});
