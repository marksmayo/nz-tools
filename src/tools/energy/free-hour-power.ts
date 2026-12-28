import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const LOADS = { cylinder: 3, ev: 7.4, plugev: 1.8, dryer: 2.4, dishwasher: 1, washer: 0.5, heatpump: 1.5, oven: 2, spa: 2 } as const;

export default defineTool({
  slug: 'free-hour-power',
  category: 'energy',
  title: 'Free hour of power planner',
  summary: 'Plan what to run in a free hour of power, check the load against your main fuse, and see what it is worth a year.',
  keywords: ['free hour of power', 'hour of power what to run', 'free power hour savings nz'],
  inputs: {
    loads: {
      type: 'multi', label: 'Run in the free time', default: ['cylinder', 'dryer', 'dishwasher', 'washer'],
      help: 'Typical draw while running. Needs timers or appliances that can start themselves.',
      options: {
        cylinder: 'Hot water cylinder (3 kW)', ev: 'EV wall charger (7.4 kW)', plugev: 'EV on a normal plug (1.8 kW)', dryer: 'Dryer (2.4 kW)',
        dishwasher: 'Dishwasher (1 kW)', washer: 'Washing machine (0.5 kW)', heatpump: 'Heat pump (1.5 kW)', oven: 'Oven (2 kW)', spa: 'Spa pool heater (2 kW)',
      },
    },
    minutes: { type: 'number', label: 'Free time', default: 60, min: 5, max: 480, suffix: 'minutes a day' },
    days: { type: 'number', label: 'Days you use it', default: 6, min: 1, max: 7, integer: true, suffix: 'days a week' },
    fuse: { type: 'number', label: 'Main fuse', default: 63, min: 10, max: 200, suffix: 'amps', help: 'Often 63 A for a single-phase house. Look at your switchboard label or ask an electrician.' },
    price: POWER_PRICE,
  },
  how: [
    'The draw of each appliance is added up and multiplied by the free time. The total is capped at what the main fuse can carry at 230 volts.',
    'The value assumes you would otherwise have bought all of that power at your normal price.',
  ],
  run({ loads, minutes, days, fuse, price }) {
    const kw = loads.reduce((t, k) => t + LOADS[k], 0);
    const limit = (fuse * 230) / 1000;
    const kwh = (Math.min(kw, limit) * minutes) / 60;
    return {
      results: [
        { label: 'Worth a year', value: money(dollars(kwh * days * 52, price), 0) },
        { label: 'Free power each time', value: `${num(kwh, 1)} kWh` },
        { label: 'Worth each time', value: money(dollars(kwh, price)) },
        { label: 'Total load', value: `${num(kw, 1)} kW` },
        { label: 'Main fuse check', value: kw > limit ? `Over by ${num(kw - limit, 1)} kW: run less at once` : `${num(limit - kw, 1)} kW to spare` },
      ],
      notes: ['Leave a margin for the oven, heating and lights. Free-hour plans often charge more the rest of the day, so compare the whole bill.', 'Appliances slow down or stop once their job is done, so real use can be lower.'],
    };
  },
});
