import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'electric-blanket',
  category: 'energy',
  title: 'Electric blanket or bedroom heater?',
  summary: 'Compare the nightly and winter cost of an electric blanket with running a bedroom heater overnight.',
  keywords: ['electric blanket cost to run nz', 'electric blanket vs heater', 'cheapest way to heat bedroom'],
  inputs: {
    blanket: { type: 'number', label: 'Blanket power', default: 100, min: 5, max: 500, suffix: 'W', help: 'On the label at full heat. Low settings use much less.' },
    blanketHours: { type: 'number', label: 'Blanket time', default: 2, min: 0.1, max: 24, suffix: 'hours a night' },
    heater: { type: 'number', label: 'Heater power', default: 1500, min: 100, max: 5000, suffix: 'W' },
    heaterHours: { type: 'number', label: 'Heater time', default: 8, min: 0.1, max: 24, suffix: 'hours a night' },
    duty: { type: 'number', label: 'Heater share of time on', default: 50, min: 5, max: 100, suffix: '%', help: 'Estimate for a heater with a thermostat.' },
    nights: { type: 'number', label: 'Nights a year', default: 120, min: 1, max: 366, integer: true },
    price: POWER_PRICE,
  },
  how: ['Watts times hours gives the power each uses in a night. The heater is reduced by the share of time its thermostat keeps it on.'],
  run({ blanket, blanketHours, heater, heaterHours, duty, nights, price }) {
    const b = dollars((blanket * blanketHours) / 1000, price);
    const h = dollars((heater * heaterHours * duty) / 100_000, price);
    return {
      results: [
        { label: 'Blanket a night', value: money(b) },
        { label: 'Heater a night', value: money(h) },
        { label: 'Difference over winter', value: money((h - b) * nights) },
        { label: 'Blanket over winter', value: money(b * nights) },
        { label: 'Heater over winter', value: money(h * nights) },
        { label: 'Blanket energy a night', value: `${num((blanket * blanketHours) / 1000)} kWh` },
      ],
      notes: ['A blanket warms the bed, not the room. Babies, older people and anyone unwell need a room of at least 18°C.', 'Check blankets for worn wires or scorch marks each year, lay them flat and turn them off before you sleep unless they are made for all-night use.'],
    };
  },
});
