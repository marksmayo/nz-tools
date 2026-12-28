import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const rate = (label: string, value: number) => ({ type: 'number', label, default: value, min: 0, max: 20, suffix: '%', help: 'An example. Your card terms list the real fee.' } as const);
const flat = (label: string, value: number) => ({ type: 'number', label, default: value, min: 0, max: 100, prefix: '$', help: 'An example. Your card terms list the real fee.' } as const);

export default defineTool({
  slug: 'overseas-card-fees',
  category: 'travel-distance',
  title: 'Overseas spending fees calculator',
  summary: 'Compare what two bank or travel cards charge for foreign currency purchases and overseas cash machine withdrawals on your trip.',
  keywords: ['overseas card fees nz', 'foreign transaction fee calculator', 'best travel card nz', 'currency conversion fee'],
  inputs: {
    spend: { type: 'number', label: 'Card purchases overseas', default: 3000, min: 0, max: 1_000_000, prefix: '$', help: 'In New Zealand dollars.' },
    cash: { type: 'number', label: 'Cash withdrawn overseas', default: 500, min: 0, max: 1_000_000, prefix: '$', help: 'In New Zealand dollars.' },
    times: { type: 'number', label: 'Number of withdrawals', default: 3, min: 0, max: 500, integer: true },
    feeA: rate('Card A: currency fee', 2.1),
    atmA: flat('Card A: fee for each withdrawal', 7.5),
    feeB: rate('Card B: currency fee', 0.5),
    atmB: flat('Card B: fee for each withdrawal', 5),
    fixedB: flat('Card B: joining or card fee', 10),
    dcc: { type: 'number', label: 'Markup if you choose to pay in NZ dollars', default: 5, min: 0, max: 20, suffix: '%', help: 'An example. Shops and cash machines set this rate themselves.' },
  },
  how: [
    'Each card charges its currency fee on everything you spend and withdraw, plus a flat fee for every withdrawal. Card B can also have a one-off cost.',
    'If a shop offers to charge you in New Zealand dollars, it is using its own exchange rate. The last result shows what that markup would cost on your purchases. This tool covers card fees only, not travel insurance.',
  ],
  run({ spend, cash, times, feeA, atmA, feeB, atmB, fixedB, dcc }) {
    const total = spend + cash;
    const a = (total * feeA) / 100 + times * atmA;
    const b = (total * feeB) / 100 + times * atmB + fixedB;
    const gap = Math.abs(a - b);
    return {
      results: [
        { label: 'Cheaper card', value: gap < 0.005 ? 'Both cost the same' : `Card ${a < b ? 'A' : 'B'} by ${money(gap)}` },
        { label: 'Card A fees', value: money(a) },
        { label: 'Card B fees', value: money(b) },
        { label: 'Card A fees as a share', value: total ? pct((a / total) * 100) : 'No spending' },
        { label: 'Card B fees as a share', value: total ? pct((b / total) * 100) : 'No spending' },
        { label: 'Cost of paying in NZ dollars', value: money((spend * dcc) / 100) },
      ],
      charts: [{
        type: 'stacked', title: 'Fees by type', labels: ['Card A', 'Card B'], format: 'money',
        series: [
          { name: 'Currency fee', values: [(total * feeA) / 100, (total * feeB) / 100] },
          { name: 'Withdrawals', values: [times * atmA, times * atmB] }, { name: 'Card fee', values: [0, fixedB] },
        ],
      }],
    };
  },
});
