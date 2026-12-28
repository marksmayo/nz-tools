import { dollars, payback } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'solar-battery',
  category: 'energy',
  title: 'Home battery payback calculator',
  summary: 'Work out whether a home battery pays for itself from the peak price it avoids, charging cost, efficiency and lifetime.',
  keywords: ['home battery worth it nz', 'solar battery payback', 'powerwall cost nz savings'],
  inputs: {
    size: { type: 'number', label: 'Usable capacity', default: 10, min: 0.5, max: 200, suffix: 'kWh' },
    used: { type: 'number', label: 'Capacity used on a normal day', default: 80, min: 1, max: 100, suffix: '%' },
    peak: { type: 'number', label: 'Price it replaces', default: 39.3, min: 0, max: 200, suffix: 'c/kWh', help: 'The rate you pay in the evening. The default is the early 2026 average.' },
    charge: { type: 'number', label: 'Cost of charging', default: 14, min: 0, max: 200, suffix: 'c/kWh', help: 'The buyback you give up on solar, or your night rate.' },
    efficiency: { type: 'number', label: 'Round-trip efficiency', default: 90, min: 50, max: 100, suffix: '%' },
    cost: { type: 'number', label: 'Installed cost', default: 14_000, min: 0, max: 500_000, prefix: '$', help: 'Estimate. Use a written quote.' },
    life: { type: 'number', label: 'Expected life', default: 15, min: 1, max: 30, integer: true, suffix: 'years', help: 'Many warranties run for 10 years.' },
  },
  how: [
    'Each kWh out of the battery saves the evening price but costs slightly more than one kWh to charge, because some is lost going in and out.',
    'Yearly saving is that gap times the kWh shifted each day. Capacity fade, price rises, finance and payments for supporting the grid are left out.',
  ],
  sources: ['eeca'],
  run({ size, used, peak, charge, efficiency, cost, life }) {
    const shifted = size * (used / 100) * 365;
    const gap = peak - charge / (efficiency / 100);
    const saving = dollars(shifted, gap);
    const labels = Array.from({ length: life + 1 }, (_, i) => String(i));
    return {
      results: [
        { label: 'Payback time', value: payback(cost, saving) },
        { label: 'Saving a year', value: money(saving, 0) },
        { label: 'Gain over its life', value: money(saving * life - cost, 0) },
        { label: 'Value of each stored kWh', value: `${num(gap, 1)}c` },
        { label: 'Cost to break even', value: money(Math.max(0, saving * life), 0) },
      ],
      charts: [{ type: 'line', title: 'Net position by year', labels, xLabel: 'Years', format: 'money', series: [{ name: 'Net position', values: labels.map((_, i) => saving * i - cost) }] }],
      notes: ['This puts no value on backup power in an outage. Not every battery can run the house when the grid is down.'],
    };
  },
});
