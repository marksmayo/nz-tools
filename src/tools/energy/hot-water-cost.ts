import { dollars, POWER_PRICE, waterKwh } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'hot-water-cost',
  category: 'energy',
  title: 'Household hot water cost',
  summary: 'Estimate what your household spends on hot water a year: showers, taps and laundry, and heat lost from the cylinder.',
  keywords: ['hot water cost nz', 'hot water cylinder running cost', 'hot water heat pump savings'],
  inputs: {
    people: { type: 'number', label: 'People at home', default: 3, min: 1, max: 20, integer: true },
    minutes: { type: 'number', label: 'Shower time each', default: 7, min: 0, max: 60, suffix: 'minutes a day' },
    flow: { type: 'number', label: 'Shower flow', default: 9, min: 1, max: 30, suffix: 'litres a minute', help: 'Time a bucket. Efficient heads use 9 or less.' },
    other: { type: 'number', label: 'Other hot water each', default: 15, min: 0, max: 200, suffix: 'litres a day', help: 'Estimate for taps, dishes and laundry, heated to 60°C.' },
    inlet: { type: 'number', label: 'Cold water temperature', default: 14, min: 2, max: 30, suffix: '°C' },
    loss: { type: 'number', label: 'Cylinder heat loss', default: 2, min: 0, max: 10, suffix: 'kWh a day', help: 'Estimate: about 1.5 for a new cylinder and 3 or more for an old one. Use 0 for continuous flow.' },
    efficiency: { type: 'number', label: 'Heating efficiency', default: 100, min: 10, max: 500, suffix: '%', help: '100 for an electric cylinder, about 300 for a hot water heat pump, about 80 for gas.' },
    price: { ...POWER_PRICE, label: 'Energy price' },
  },
  how: [
    'Heating one litre by one degree takes 4.186 kJ. Showers are counted at 40°C and other hot water at 60°C.',
    'Heat lost from a storage cylinder is added for every day of the year, then everything is divided by the heating efficiency.',
  ],
  sources: ['eeca'],
  run({ people, minutes, flow, other, inlet, loss, efficiency, price }) {
    const year = (kwh: number) => dollars(kwh * 365 / (efficiency / 100), price);
    const showers = year(waterKwh(people * minutes * flow, 40 - inlet));
    const taps = year(waterKwh(people * other, 60 - inlet));
    const standing = year(loss);
    const total = showers + taps + standing;
    return {
      results: [
        { label: 'Hot water cost a year', value: money(total, 0) },
        { label: 'Showers', value: money(showers, 0) },
        { label: 'Taps, dishes and laundry', value: money(taps, 0) },
        { label: 'Cylinder heat loss', value: money(standing, 0) },
        { label: 'Cost a week', value: money(total * 7 / 365) },
        { label: 'Shower water a day', value: `${num(people * minutes * flow, 0)} litres` },
      ],
      charts: [{ type: 'bar', title: 'Where the money goes', labels: ['Showers', 'Taps and laundry', 'Heat loss'], format: 'money', series: [{ name: 'Cost a year', values: [showers, taps, standing] }] }],
      notes: ['Keep a storage cylinder at 60°C or more to stop Legionella growing. Lower the temperature at the tap with a tempering valve instead.'],
    };
  },
});
