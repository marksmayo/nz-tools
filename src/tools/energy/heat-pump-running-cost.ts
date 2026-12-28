import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'heat-pump-running-cost',
  category: 'energy',
  title: 'Heat pump running cost calculator',
  summary: 'Estimate what a heat pump costs an hour, a day and over winter, and compare it with a plug-in heater.',
  keywords: ['heat pump running cost nz', 'cost to run heat pump per hour', 'heat pump power bill winter'],
  inputs: {
    output: { type: 'number', label: 'Average heat output', default: 3, min: 0.1, max: 50, suffix: 'kW', help: 'A 6 kW unit often averages about half its rating once the room is warm.' },
    cop: { type: 'number', label: 'Efficiency (COP)', default: 3.5, min: 1, max: 7, help: 'Units of heat per unit of power. An estimate for a modern unit; use the seasonal figure on the label.' },
    hours: { type: 'number', label: 'Hours a day', default: 6, min: 0.5, max: 24, suffix: 'hours' },
    days: { type: 'number', label: 'Heating season', default: 150, min: 1, max: 366, integer: true, suffix: 'days' },
    price: POWER_PRICE,
  },
  how: [
    'A heat pump moves heat rather than making it, so power used is the heat output divided by its COP.',
    'A plug-in heater turns one unit of power into one unit of heat, whatever its shape or price, so its COP is 1.',
  ],
  sources: ['eeca'],
  run({ output, cop, hours, days, price }) {
    const input = output / cop;
    const season = dollars(input * hours * days, price);
    const heater = dollars(output * hours * days, price);
    return {
      results: [
        { label: 'Cost for the season', value: money(season, 0) },
        { label: 'Cost an hour', value: money(dollars(input, price)) },
        { label: 'Cost a day', value: money(dollars(input * hours, price)) },
        { label: 'Power drawn', value: `${num(input)} kW` },
        { label: 'Same heat from plug-in heaters', value: money(heater, 0) },
        { label: 'Saved by the heat pump', value: money(heater - season, 0) },
      ],
      charts: [{ type: 'bar', title: 'Season cost for the same heat', labels: ['Heat pump', 'Plug-in heater'], format: 'money', series: [{ name: 'Cost', values: [season, heater] }] }],
      notes: ['Efficiency drops on frosty days and when filters are dirty.'],
    };
  },
});
