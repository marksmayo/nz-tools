import { fixed, money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'nappy-cost',
  category: 'family-benefits',
  title: 'Cloth vs disposable nappies',
  summary: 'Compare the total cost of disposable and cloth nappies, including washing, and see when cloth pays for itself.',
  keywords: ['cloth nappies vs disposable cost nz', 'cost of nappies nz', 'reusable nappies savings', 'how many nappies a day'],
  inputs: {
    perDay: { type: 'number', label: 'Nappies a day', default: 6, min: 1, max: 20 },
    months: { type: 'number', label: 'Months in nappies', default: 30, min: 1, max: 60, integer: true, suffix: 'months' },
    price: { type: 'number', label: 'Disposable nappy', default: 0.4, min: 0, max: 10, prefix: '$', suffix: 'each' },
    setup: { type: 'number', label: 'Cloth nappies, liners and covers', default: 700, min: 0, max: 10_000, prefix: '$', help: 'Less if you buy second-hand or your council has a discount.' },
    washes: { type: 'number', label: 'Extra washes', default: 3, min: 0, max: 21, suffix: 'a week' },
    wash: { type: 'number', label: 'Power, water and powder', default: 1, min: 0, max: 20, prefix: '$', suffix: 'a wash', help: 'An estimate to replace. More if you use a dryer.' },
    resale: { type: 'number', label: 'Resale value of cloth', default: 100, min: 0, max: 10_000, prefix: '$' },
  },
  how: ['A month is counted as 365 / 12 days. Break-even is the month when money saved on disposables covers the cloth nappies you bought, before any resale. Using cloth for a second child makes it cheaper again.'],
  run({ perDay, months, price, setup, washes, wash, resale }) {
    const days = 365 / 12;
    const throwaway = perDay * days * price;
    const washing = ((washes * wash) / 7) * days;
    const cloth = setup + washing * months - resale;
    const saved = throwaway - washing;
    const labels = Array.from({ length: months + 1 }, (_, i) => String(i));
    return {
      results: [
        { label: 'Cloth saves', value: money(throwaway * months - cloth, 0) },
        { label: 'Disposables in total', value: money(throwaway * months, 0) },
        { label: 'Cloth in total', value: money(cloth, 0) },
        { label: 'Cloth pays for itself after', value: saved > 0 && setup / saved <= months ? `${fixed(setup / saved, 1)} months` : 'Not in this time' },
        { label: 'Disposables used', value: num(perDay * days * months, 0) },
      ],
      charts: [{
        type: 'line', title: 'Money spent so far', labels, xLabel: 'Months', format: 'money',
        series: [
          { name: 'Disposable', values: labels.map((_, i) => throwaway * i) },
          { name: 'Cloth before resale', values: labels.map((_, i) => setup + washing * i) },
        ],
      }],
    };
  },
});
