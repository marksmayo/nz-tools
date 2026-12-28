import { dollars } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'off-peak-shift',
  category: 'energy',
  title: 'Off-peak shifting savings',
  summary: 'See what you save by moving laundry, dishwasher and EV charging from peak to off-peak power prices.',
  keywords: ['off peak power nz', 'time of use power plan savings', 'cheapest time to run dishwasher'],
  inputs: {
    peak: { type: 'number', label: 'Peak price', default: 42, min: 0, max: 200, suffix: 'c/kWh', help: 'Example prices. Use your plan.' },
    off: { type: 'number', label: 'Off-peak price', default: 22, min: 0, max: 200, suffix: 'c/kWh' },
    washes: { type: 'number', label: 'Washing machine loads', default: 4, min: 0, max: 50, suffix: 'a week', help: 'Counted at 0.5 kWh each for a cold or cool wash.' },
    dryer: { type: 'number', label: 'Dryer loads', default: 2, min: 0, max: 50, suffix: 'a week', help: 'Counted at 4 kWh each for a vented dryer.' },
    dishes: { type: 'number', label: 'Dishwasher loads', default: 5, min: 0, max: 50, suffix: 'a week', help: 'Counted at 1 kWh each.' },
    km: { type: 'number', label: 'EV driving charged at home', default: 0, min: 0, max: 5000, suffix: 'km a week', help: 'Counted at 18 kWh per 100 km.' },
  },
  how: [
    'Each load is turned into kWh using typical figures, then multiplied by the gap between your peak and off-peak price.',
    'Off-peak hours differ between plans. Many start at 9 pm or 11 pm and also cover the middle of the day or weekends.',
  ],
  sources: ['eeca'],
  run({ peak, off, washes, dryer, dishes, km }) {
    const loads: [string, number][] = [
      ['Washing machine', washes * 0.5], ['Dryer', dryer * 4], ['Dishwasher', dishes], ['EV charging', km * 0.18],
    ];
    const kwh = loads.reduce((t, [, k]) => t + k, 0);
    return {
      results: [
        { label: 'Saving a year', value: money(dollars(kwh * 52, peak - off)) },
        { label: 'Saving a week', value: money(dollars(kwh, peak - off)) },
        { label: 'Power moved a week', value: `${num(kwh, 1)} kWh` },
        { label: 'Cost at peak a year', value: money(dollars(kwh * 52, peak)) },
      ],
      tables: [{ caption: 'Saving by appliance', head: ['Load', 'kWh a week', 'Saving a year'], rows: loads.map(([n, k]) => [n, num(k, 1), money(dollars(k * 52, peak - off))]) }],
      notes: ['For fire safety, avoid running dryers and dishwashers while everyone is asleep or out.', 'A time-of-use plan can cost more overall if most of your power is still used at peak. Compare whole bills.'],
    };
  },
});
