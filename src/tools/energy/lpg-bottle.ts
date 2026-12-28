import { LPG_KWH } from '../../lib/energy';
import { money, num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const APPLIANCES = { bbq: 40, hob: 25, cabinet: 15, patio: 45, water: 125 } as const;

export default defineTool({
  slug: 'lpg-bottle',
  category: 'energy',
  title: 'How long will an LPG bottle last?',
  summary: 'Work out how many hours and days a 45 kg or 9 kg gas bottle lasts for a BBQ, heater, hob or hot water, and its cost.',
  keywords: ['how long does a 9kg gas bottle last', '45kg gas bottle how long', 'lpg bottle calculator nz'],
  inputs: {
    kg: { type: 'number', label: 'Gas in the bottle', default: 9, min: 0.1, max: 210, suffix: 'kg', help: '9 kg for a BBQ bottle, 45 kg for a house bottle. Weigh it and take off the tare weight if part used.' },
    appliance: { type: 'select', label: 'Appliance', default: 'bbq', options: { bbq: 'BBQ, 4 burners (40 MJ/h)', hob: 'Gas hob in normal use (25 MJ/h)', cabinet: 'Cabinet heater (15 MJ/h)', patio: 'Patio heater (45 MJ/h)', water: 'Continuous flow hot water (125 MJ/h)', custom: 'Enter the rating' } },
    rating: { type: 'number', label: 'Gas rating', default: 40, min: 0.5, max: 1000, suffix: 'MJ/h', help: 'On the data plate.', showIf: { field: 'appliance', in: ['custom'] } },
    hours: { type: 'number', label: 'Use on days you run it', default: 1, min: 0.05, max: 24, suffix: 'hours' },
    price: { type: 'number', label: 'Price of a full bottle or refill', default: 40, min: 0, max: 2000, prefix: '$', help: 'Estimate. Match it to the kilograms above.' },
  },
  how: [
    'LPG holds about 13.8 kWh a kilogram, which is 49.7 megajoules. Dividing the energy in the bottle by the appliance rating gives hours at full flame.',
    'Preset ratings are typical. On a lower flame the bottle lasts longer.',
  ],
  run({ kg, appliance, rating, hours, price }) {
    const mj = kg * LPG_KWH * 3.6;
    const run = mj / (appliance === 'custom' ? rating : APPLIANCES[appliance]);
    return {
      results: [
        { label: 'Running time', value: `${num(run, 1)} hours` },
        { label: 'Days of use', value: plural(Math.floor(run / hours), 'day') },
        { label: 'Cost an hour', value: money(price / run) },
        { label: 'Energy in the bottle', value: `${num(kg * LPG_KWH, 0)} kWh` },
        { label: 'Cost of the gas', value: `${num((price / (kg * LPG_KWH)) * 100, 1)}c/kWh` },
      ],
      notes: ['Never use a BBQ or patio heater inside, in a tent or in a garage: carbon monoxide can kill. Cabinet heaters need an open window and are not for bedrooms.'],
    };
  },
});
