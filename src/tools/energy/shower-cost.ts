import { dollars, POWER_PRICE, waterKwh } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'shower-cost',
  category: 'energy',
  title: 'Shower cost calculator',
  summary: 'See what one shower costs in power and water, what each extra minute adds, and what a shorter shower saves in a year.',
  keywords: ['how much does a shower cost nz', 'cost of a 10 minute shower', 'shower power use'],
  inputs: {
    minutes: { type: 'number', label: 'Shower length', default: 10, min: 1, max: 60, suffix: 'minutes' },
    flow: { type: 'number', label: 'Flow', default: 9, min: 1, max: 30, suffix: 'litres a minute', help: 'Time how long a 9 litre bucket takes to fill.' },
    temp: { type: 'number', label: 'Shower temperature', default: 40, min: 31, max: 50, suffix: '°C' },
    inlet: { type: 'number', label: 'Cold water temperature', default: 14, min: 2, max: 30, suffix: '°C' },
    price: POWER_PRICE,
    water: { type: 'number', label: 'Water price', default: 0, min: 0, max: 50, prefix: '$', suffix: 'per 1,000 litres', help: 'Leave at 0 if you do not pay by the litre. Include wastewater if metered.' },
    week: { type: 'number', label: 'Showers a week', default: 7, min: 1, max: 200, integer: true },
  },
  how: [
    'Litres used are heated from the cold temperature to the shower temperature at 4.186 kJ per litre per degree, using an electric cylinder. Metered water is added.',
    'Pipe and cylinder losses are left out. A hot water heat pump would use about a third of the power.',
  ],
  sources: ['eeca'],
  run({ minutes, flow, temp, inlet, price, water, week }) {
    const perMinute = dollars(waterKwh(flow, temp - inlet), price) + (flow * water) / 1000;
    const labels = Array.from({ length: 10 }, (_, i) => String((i + 1) * 2));
    return {
      results: [
        { label: 'Cost of a shower', value: money(perMinute * minutes) },
        { label: 'Each extra minute', value: money(perMinute) },
        { label: 'Cost a year', value: money(perMinute * minutes * week * 52, 0) },
        { label: 'Saved a year by one minute less', value: money(perMinute * week * 52, 0) },
        { label: 'Water used', value: `${num(flow * minutes, 0)} litres` },
        { label: 'Energy used', value: `${num(waterKwh(flow * minutes, temp - inlet))} kWh` },
      ],
      charts: [{ type: 'line', title: 'Cost by shower length', labels, xLabel: 'Minutes', format: 'money', series: [{ name: 'One shower', values: labels.map((m) => Number(m) * perMinute) }] }],
    };
  },
});
