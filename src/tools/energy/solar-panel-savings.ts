import { dollars, POWER_PRICE, SUN, SUN_OPTIONS } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'solar-panel-savings',
  category: 'energy',
  title: 'Solar panel savings and payback',
  summary: 'Estimate solar generation, yearly savings and payback from self-use, buyback rate and system cost, with a 25-year graph.',
  keywords: ['solar panels nz worth it', 'solar payback calculator nz', 'solar buyback rate savings'],
  inputs: {
    kw: { type: 'number', label: 'System size', default: 6, min: 0.3, max: 100, suffix: 'kW' },
    region: { type: 'select', label: 'Region', options: SUN_OPTIONS, default: 'auckland' },
    self: { type: 'number', label: 'Power you use yourself', default: 40, min: 0, max: 100, suffix: '%', help: 'Often 30% to 50% without a battery. Higher if someone is home in the day.' },
    price: POWER_PRICE,
    buyback: { type: 'number', label: 'Buyback rate', default: 14, min: 0, max: 100, suffix: 'c/kWh', help: 'Estimate. Check what your retailer pays for exports.' },
    cost: { type: 'number', label: 'Installed cost', default: 13_000, min: 0, max: 500_000, prefix: '$', help: 'Estimate. Use a written quote.' },
    rise: { type: 'number', label: 'Power price rise', default: 2, min: 0, max: 15, suffix: '% a year' },
  },
  how: [
    'Generation is the system size times a typical yearly yield for your region. Power you use replaces bought power; the rest is sold at the buyback rate.',
    'Panels are assumed to lose 0.5% of output a year. Your power price rises as entered while the buyback rate stays flat. Finance costs, inverter replacement and tax are left out.',
  ],
  sources: ['eeca'],
  run({ kw, region, self, price, buyback, cost, rise }) {
    const generation = kw * SUN[region];
    const own = generation * (self / 100);
    const totals = [-cost];
    for (let y = 0; y < 25; y++) {
      totals.push(totals[y] + (dollars(own, price) * (1 + rise / 100) ** y + dollars(generation - own, buyback)) * 0.995 ** y);
    }
    const paid = totals.findIndex((t) => t >= 0);
    const years = paid < 1 ? paid : paid - totals[paid] / (totals[paid] - totals[paid - 1]);
    return {
      results: [
        { label: 'Payback time', value: paid < 0 ? 'More than 25 years' : `${num(years, 1)} years` },
        { label: 'First-year saving', value: money(totals[1] - totals[0], 0) },
        { label: 'Generation in year one', value: `${num(generation, 0)} kWh` },
        { label: 'Exported in year one', value: `${num(generation - own, 0)} kWh` },
        { label: 'Gain after 25 years', value: money(totals[25], 0) },
      ],
      charts: [{ type: 'line', title: 'Total saved after paying for the system', labels: totals.map((_, i) => String(i)), xLabel: 'Years', format: 'money', series: [{ name: 'Net position', values: totals }] }],
      notes: ['Regional yields are planning estimates for unshaded, north-facing panels. Shade and east or west roofs reduce them, so ask for a site-specific estimate.'],
    };
  },
});
