import { dollars, POWER_PRICE, PRICE_NOTE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const WATTS = { heater: 2400, oven: 2000, kettle: 2200, tv: 100, computer: 150, fan: 50, microwave: 1200, vacuum: 1400 } as const;

export default defineTool({
  slug: 'appliance-running-cost',
  category: 'energy',
  title: 'Appliance running cost calculator',
  summary: 'Work out what any appliance costs to run by the hour, week, month and year from its watts and how long you use it.',
  keywords: ['appliance running cost nz', 'how much does a heater cost to run', 'watts to cost calculator'],
  inputs: {
    appliance: {
      type: 'select', label: 'Appliance', default: 'heater', help: 'Presets are typical ratings. Pick "Enter watts" to use the label on yours.',
      options: {
        heater: 'Plug-in heater (2,400 W)', oven: 'Oven while heating (2,000 W)', kettle: 'Kettle (2,200 W)', tv: 'Television (100 W)',
        computer: 'Desktop computer (150 W)', fan: 'Fan (50 W)', microwave: 'Microwave (1,200 W)', vacuum: 'Vacuum cleaner (1,400 W)', custom: 'Enter watts',
      },
    },
    watts: { type: 'number', label: 'Power rating', default: 1000, min: 1, max: 50_000, suffix: 'W', showIf: { field: 'appliance', in: ['custom'] } },
    hours: { type: 'number', label: 'Time on', default: 3, min: 0, max: 24, suffix: 'hours a day' },
    days: { type: 'number', label: 'Days used', default: 7, min: 1, max: 7, integer: true, suffix: 'days a week' },
    price: POWER_PRICE,
  },
  how: [
    'Watts divided by 1,000 gives kilowatts. Kilowatts times hours gives kWh, and kWh times your power price gives the cost.',
    'Anything with a thermostat, such as a heater or oven, switches off once warm, so count only the time it is drawing power.',
  ],
  run({ appliance, watts, hours, days, price }) {
    const kw = (appliance === 'custom' ? watts : WATTS[appliance]) / 1000;
    const week = kw * hours * days;
    return {
      results: [
        { label: 'Cost a week', value: money(dollars(week, price)) },
        { label: 'Cost an hour', value: money(dollars(kw, price)) },
        { label: 'Cost a month', value: money(dollars(week * 365 / 7 / 12, price)) },
        { label: 'Cost a year', value: money(dollars(week * 365 / 7, price)) },
        { label: 'Energy a week', value: `${num(week, 1)} kWh` },
      ],
      notes: [PRICE_NOTE],
    };
  },
});
