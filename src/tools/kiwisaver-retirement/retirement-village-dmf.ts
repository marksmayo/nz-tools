import { money } from '../../lib/format';
import { yearLabels } from '../../lib/kiwisaver-retirement';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'retirement-village-dmf',
  category: 'kiwisaver-retirement',
  title: 'Retirement village deferred management fee',
  summary: 'Work out the deferred management fee, weekly fees and the payout when you leave a retirement village.',
  keywords: ['deferred management fee calculator', 'retirement village costs nz', 'occupation right agreement', 'retirement village exit payment'],
  inputs: {
    price: { type: 'number', label: 'Price you pay to move in', default: 650_000, min: 1, max: 100_000_000, prefix: '$' },
    fee: { type: 'number', label: 'Maximum deferred management fee', default: 30, min: 0, max: 100, suffix: '%', help: 'An example. Your occupation right agreement has the real figure.' },
    build: { type: 'number', label: 'Years for the fee to build up', default: 4, min: 1, max: 20, suffix: 'years', help: 'An example to replace.' },
    stay: { type: 'number', label: 'Years you stay', default: 8, min: 1, max: 40, integer: true, suffix: 'years' },
    weekly: { type: 'number', label: 'Weekly village fee', default: 170, min: 0, max: 10_000, prefix: '$', help: 'An example to replace.' },
    rise: { type: 'number', label: 'Yearly rise in the weekly fee', default: 0, min: 0, max: 20, suffix: '%', help: 'Use 0 if the fee is fixed for life.' },
    other: { type: 'number', label: 'Other exit charges', default: 0, min: 0, max: 10_000_000, prefix: '$', help: 'Such as refurbishment or a sales fee, if your agreement has them.' },
    growth: { type: 'number', label: 'House price growth outside the village', default: 3, min: 0, max: 20, suffix: '% a year', help: 'An assumption, for comparison only.' },
  },
  how: [
    'Most villages sell a right to live in the unit, not the unit itself. When you leave you get back what you paid, less a deferred management fee that builds up evenly over the first few years. The village usually keeps any rise in value.',
    'Capital gains are assumed to stay with the village. Ask how long you wait for your money after moving out, whether weekly fees stop when you leave, and what a move to care costs.',
    'You must get independent legal advice before you sign, and there is a cooling-off period. The Retirement Commission has guides, and Sorted explains the choices.',
  ],
  sources: ['sorted'],
  run({ price, fee, build, stay, weekly, rise, other, growth }) {
    const dmf = (y: number) => ((price * fee) / 100) * Math.min(1, y / build);
    const payout = (y: number) => Math.max(0, price - dmf(y) - (y === 0 ? 0 : other));
    const paid = Array.from({ length: stay }, (_, y) => weekly * 52 * (1 + rise / 100) ** y).reduce((a, b) => a + b, 0);
    const cost = price - payout(stay) + paid;
    const labels = yearLabels(stay);
    return {
      results: [
        { label: 'Payout when you leave', value: money(payout(stay), 0) },
        { label: 'Deferred management fee', value: money(dmf(stay), 0) },
        { label: 'Weekly fees over your stay', value: money(paid, 0) },
        { label: 'Total cost of living there', value: money(cost, 0) },
        { label: 'Total cost per week', value: money(cost / (stay * 52)) },
        { label: 'What the same money in a house could be worth', value: money(price * (1 + growth / 100) ** stay, 0) },
      ],
      charts: [{
        type: 'line', title: 'Payout by year you leave', labels, xLabel: 'Years in the village', format: 'money',
        series: [{ name: 'Payout', values: labels.map((_, y) => payout(y)) }],
      }],
    };
  },
});
