import { futureValue } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { periodRate, periodsToReach } from '../../lib/kiwisaver-retirement';
import { duration, wholeUp } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-market-drop',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver market drop recovery',
  summary: 'Work out how much your KiwiSaver must grow to recover from a market fall, and how long that could take.',
  keywords: ['kiwisaver dropped', 'kiwisaver losing money', 'market crash recovery calculator', 'should i change kiwisaver fund'],
  inputs: {
    before: { type: 'number', label: 'Balance before the fall', default: 60_000, min: 1, max: 100_000_000, prefix: '$' },
    fall: { type: 'number', label: 'Size of the fall', default: 20, min: 0.1, max: 95, suffix: '%' },
    monthly: { type: 'number', label: 'Total going in', default: 400, min: 0, max: 100_000, prefix: '$', suffix: 'a month', help: 'From you, your employer after tax, and the government.' },
    ret: { type: 'number', label: 'Return after the fall', default: 4.5, min: 0.1, max: 30, suffix: '% a year', help: 'An assumption. Nobody can know this in advance.' },
  },
  how: [
    'A fall needs a bigger rise to undo it, because the rise works on a smaller balance. After a 50% fall you need a 100% gain to get back to where you were.',
    'The recovery time assumes a steady return. Real markets jump around, and some recoveries are much faster or slower.',
    'Moving to a conservative fund after a fall locks in the loss and leaves you with a lower expected return. If the drop worries you, or you need the money soon, talk to your provider or a financial adviser first.',
  ],
  sources: ['fma-kiwisaver-projections', 'sorted'],
  run({ before, fall, monthly, ret }) {
    const after = before * (1 - fall / 100);
    const rate = periodRate(ret / 100, 12);
    const wait = (add: number) => wholeUp(periodsToReach(before, after, add, rate));
    const months = wait(monthly);
    const step = Math.ceil(months / 40);
    const points = Array.from({ length: Math.ceil(months / step) + 1 }, (_, i) => i * step);
    return {
      results: [
        { label: 'Rise needed to recover', value: pct((before / after - 1) * 100) },
        { label: 'Balance after the fall', value: money(after) },
        { label: 'Lost on paper', value: money(before - after) },
        { label: 'Time to recover with contributions', value: duration(months) },
        { label: 'Time to recover without contributions', value: duration(wait(0)) },
      ],
      charts: [{
        type: 'line', title: 'Getting back to where you were', labels: points.map(String), xLabel: 'Months after the fall', format: 'money',
        series: [
          { name: 'With contributions', values: points.map((n) => futureValue(after, monthly, rate, n)) },
          { name: 'Balance before the fall', values: points.map(() => before) },
        ],
      }],
    };
  },
});
