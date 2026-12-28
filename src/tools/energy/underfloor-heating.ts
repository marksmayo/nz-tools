import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'underfloor-heating',
  category: 'energy',
  title: 'Underfloor heating running cost',
  summary: 'Estimate the daily and seasonal cost of electric underfloor heating from floor area, watts per square metre and hours.',
  keywords: ['underfloor heating cost nz', 'bathroom underfloor heating running cost', 'electric floor heating per m2'],
  inputs: {
    area: { type: 'number', label: 'Heated floor area', default: 5, min: 0.5, max: 500, suffix: 'm²', help: 'Leave out the space under vanities, baths and fixed cabinets.' },
    density: { type: 'number', label: 'Mat power', default: 150, min: 30, max: 300, suffix: 'W/m²', help: 'On the thermostat label or plan. Tile mats are often 150.' },
    hours: { type: 'number', label: 'Time switched on', default: 5, min: 0.5, max: 24, suffix: 'hours a day' },
    duty: { type: 'number', label: 'Share of that time heating', default: 60, min: 5, max: 100, suffix: '%', help: 'Estimate. The thermostat cycles once the floor is warm.' },
    days: { type: 'number', label: 'Days a year', default: 150, min: 1, max: 366, integer: true, suffix: 'days' },
    price: POWER_PRICE,
  },
  how: ['Floor area times mat power gives the load. That is multiplied by the hours on and the share of time the thermostat lets it draw power, then by your price.'],
  run({ area, density, hours, duty, days, price }) {
    const kw = (area * density) / 1000;
    const daily = kw * hours * (duty / 100);
    return {
      results: [
        { label: 'Cost for the season', value: money(dollars(daily * days, price)) },
        { label: 'Cost a day', value: money(dollars(daily, price)) },
        { label: 'Load when heating', value: `${num(kw)} kW` },
        { label: 'Energy for the season', value: `${num(daily * days, 0)} kWh` },
        { label: 'Seasonal cost per square metre', value: money(dollars(daily * days, price) / area) },
      ],
      notes: ['An electric floor costs the same per unit of heat as any plug-in heater. For a whole house, compare it with a heat pump.', 'Slab floors take hours to warm, so they often run overnight on a cheaper rate.'],
    };
  },
});
