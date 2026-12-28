import { futureValue } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { balanceField, periodRate, yearLabels } from '../../lib/kiwisaver-retirement';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-fees',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver fee impact calculator',
  summary: 'See what percentage fees really cost over the years, and how much a lower-fee KiwiSaver fund could save you.',
  keywords: ['kiwisaver fees comparison', 'kiwisaver fee calculator', 'low fee kiwisaver', 'cost of fund fees nz'],
  inputs: {
    balance: balanceField,
    yearly: { type: 'number', label: 'Total going in', default: 4_500, min: 0, max: 1_000_000, prefix: '$', suffix: 'a year', help: 'From you, your employer after tax, and the government.' },
    years: { type: 'number', label: 'Years invested', default: 30, min: 1, max: 50, integer: true, suffix: 'years' },
    ret: { type: 'number', label: 'Return after tax, before fees', default: 5.5, min: 0, max: 15, suffix: '% a year', help: 'An assumption, used for both funds.' },
    feeA: { type: 'number', label: 'Fund A yearly fee', default: 1, min: 0, max: 10, suffix: '%', help: 'An example. Find the real figure in the fund update from your provider.' },
    feeB: { type: 'number', label: 'Fund B yearly fee', default: 0.5, min: 0, max: 10, suffix: '%', help: 'An example to replace.' },
    fixedA: { type: 'number', label: 'Fund A fixed member fee', default: 0, min: 0, max: 1_000, prefix: '$', suffix: 'a year' },
    fixedB: { type: 'number', label: 'Fund B fixed member fee', default: 0, min: 0, max: 1_000, prefix: '$', suffix: 'a year' },
  },
  how: [
    'A percentage fee is taken from the whole balance every year, not just from new money, so its cost compounds. The tool runs both funds with the same return before fees and compares them with a fund that charges nothing.',
    'Contributions go in monthly and fixed fees come out of them. A higher fee is only worth paying if the fund earns enough extra to cover it. Past returns do not tell you whether it will.',
  ],
  sources: ['fma-kiwisaver-projections', 'sorted'],
  run({ balance, yearly, years, ret, feeA, feeB, fixedA, fixedB }) {
    const labels = yearLabels(years);
    const fund = (fee: number, fixed: number) => {
      const rate = periodRate((1 + ret / 100) * (1 - fee / 100) - 1, 12);
      return labels.map((_, y) => Math.max(0, futureValue(balance, (yearly - fixed) / 12, rate, y * 12)));
    };
    const a = fund(feeA, fixedA);
    const b = fund(feeB, fixedB);
    const none = fund(0, 0);
    const costA = none[years] - a[years];
    const costB = none[years] - b[years];
    const share = (cost: number) => pct(none[years] === 0 ? 0 : (cost / none[years]) * 100, 1);
    return {
      results: [
        { label: 'Difference between the funds', value: money(Math.abs(a[years] - b[years]), 0) },
        { label: 'Fund A final balance', value: money(a[years], 0) },
        { label: 'Fund B final balance', value: money(b[years], 0) },
        { label: 'Lost to fees in fund A', value: `${money(costA, 0)} (${share(costA)})` },
        { label: 'Lost to fees in fund B', value: `${money(costB, 0)} (${share(costB)})` },
      ],
      charts: [{
        type: 'line', title: 'Balance after fees', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'No fees', values: none }, { name: 'Fund A', values: a }, { name: 'Fund B', values: b }],
      }],
    };
  },
});
