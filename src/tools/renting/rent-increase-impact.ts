import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rent-increase-impact',
  category: 'renting',
  title: 'Rent increase impact calculator',
  summary: 'See what a rent increase costs you a year, the percentage rise, and whether it is more than inflation.',
  keywords: ['rent increase calculator nz', 'rent increase percentage', 'is my rent increase fair', 'rent increase vs inflation'],
  inputs: {
    before: { type: 'number', label: 'Current weekly rent', default: 600, min: 1, max: 100_000, prefix: '$' },
    after: { type: 'number', label: 'New weekly rent', default: 630, min: 1, max: 100_000, prefix: '$' },
    inflation: { type: 'number', label: 'Inflation since the last increase', default: 3, min: -10, max: 100, suffix: '%', help: 'An estimate to replace. Stats NZ publishes the consumers price index each quarter.' },
    income: { type: 'number', label: 'Household take-home pay', default: 1800, min: 1, max: 1_000_000, prefix: '$', suffix: 'a week' },
  },
  how: [
    'The yearly cost is the weekly change x 52. The inflation figure shows what the old rent would be now if it had only kept up with prices.',
    'No rule caps rent at inflation. If rent is substantially above similar homes nearby, a tenant can ask the Tenancy Tribunal to reduce it to market rent.',
  ],
  sources: ['tenancy'],
  run({ before, after, inflation, income }) {
    const matched = before * (1 + inflation / 100);
    return {
      results: [
        { label: 'Extra cost a year', value: money((after - before) * 52, 0) },
        { label: 'Rent change', value: pct((after / before - 1) * 100, 1) },
        { label: 'Rent if it had matched inflation', value: money(matched) },
        { label: 'New rent compared with inflation', value: `${money(Math.abs(after - matched))} a week ${after > matched ? 'above' : 'at or below'}` },
        { label: 'Share of take-home pay now', value: pct((before / income) * 100, 1) },
        { label: 'Share of take-home pay after', value: pct((after / income) * 100, 1) },
      ],
      charts: [{ type: 'bar', title: 'Weekly rent', labels: ['Now', 'Matched to inflation', 'New rent'], format: 'money', series: [{ name: 'Weekly rent', values: [before, matched, after] }] }],
    };
  },
});
