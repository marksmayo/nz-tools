import { money, pct } from '../../lib/format';
import { dollars, percent, RWT } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'real-return',
  category: 'saving-investing',
  title: 'Real after-tax return calculator',
  summary: 'Take tax and inflation off an interest rate to see whether your savings are really growing or quietly losing value.',
  keywords: ['real return calculator', 'interest after tax and inflation', 'real interest rate nz', 'is my savings beating inflation'],
  inputs: {
    rate: percent('Interest or return before tax', 4, { max: 50, suffix: '% a year' }),
    tax: { type: 'select', label: 'Tax rate', options: { ...RWT, '28.0': '28% (PIE at the top PIR)' }, default: '30.0' },
    inflation: percent('Inflation', 3.7, { max: 50, suffix: '% a year', help: '3.7% was the rise in consumer prices in the year to September 2026.' }),
    amount: dollars('Amount invested', 10_000, { min: 1 }),
  },
  how: [
    'After-tax return = return x (1 - tax rate). Real return = (1 + after-tax return) / (1 + inflation) - 1.',
    'Tax is charged on the whole return, even the part that only makes up for inflation, so you need to earn more than inflation just to stand still.',
  ],
  sources: ['stats-cpi', 'ird-rwt'],
  run({ rate, tax, inflation, amount }) {
    const keep = 1 - Number(tax) / 100;
    const net = rate * keep;
    const real = (1 + net / 100) / (1 + inflation / 100) - 1;
    return {
      results: [
        { label: 'Real return', value: `${pct(real * 100)} a year` },
        { label: 'After tax, before inflation', value: `${pct(net)} a year` },
        { label: 'Change in buying power over a year', value: money(amount * real) },
        { label: 'Return needed to keep up', value: `${pct(inflation / keep)} a year` },
      ],
    };
  },
});
