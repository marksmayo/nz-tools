import { LPG_KWH, POWER_PRICE } from '../../lib/energy';
import { fixed, money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'heating-comparison',
  category: 'energy',
  title: 'Cost of heating compared',
  summary: 'Compare heat pump, electric, gas, LPG, pellet and wood heating by cost per kWh of useful heat and over a winter.',
  keywords: ['cheapest heating nz', 'heating cost comparison', 'heat pump vs gas vs wood fire cost'],
  inputs: {
    heat: { type: 'number', label: 'Heat needed over winter', default: 3000, min: 1, max: 100_000, suffix: 'kWh', help: 'A 3 kW heat output for 1,000 hours is 3,000 kWh.' },
    price: POWER_PRICE,
    cop: { type: 'number', label: 'Heat pump COP', default: 3.5, min: 1, max: 7 },
    gas: { type: 'number', label: 'Natural gas price', default: 18, min: 0, max: 200, suffix: 'c/kWh', help: 'Estimate, without the daily charge. Assumes an 80% efficient heater.' },
    lpg: { type: 'number', label: '45 kg LPG bottle', default: 150, min: 0, max: 1000, prefix: '$', help: 'Estimate. Assumes an 80% efficient flued heater.' },
    pellets: { type: 'number', label: '15 kg bag of pellets', default: 14, min: 0, max: 200, prefix: '$', help: 'Estimate. Assumes 4.8 kWh a kg and an 85% efficient fire.' },
    wood: { type: 'number', label: 'Dry firewood', default: 150, min: 0, max: 2000, prefix: '$', suffix: 'a m³', help: 'Estimate. Assumes pine at 1,091 kWh a cubic metre and a 65% efficient burner.' },
  },
  how: [
    'Each fuel price is divided by the energy in the fuel and the share that ends up as heat in the room, giving cents per useful kWh.',
    'LPG is taken as 13.8 kWh a kg and pine firewood as 1,091 kWh a cubic metre. Appliance efficiencies are typical values, not test results for your heater.',
  ],
  sources: ['nzffa-firewood', 'eeca'],
  run({ heat, price, cop, gas, lpg, pellets, wood }) {
    const costs: [string, number][] = [
      ['Heat pump', price / cop],
      ['Plug-in electric', price],
      ['Natural gas', gas / 0.8],
      ['LPG', (lpg * 100) / (45 * LPG_KWH * 0.8)],
      ['Pellet fire', (pellets * 100) / (15 * 4.8 * 0.85)],
      ['Wood burner', (wood * 100) / (1091 * 0.65)],
    ];
    const sorted = [...costs].sort((a, b) => a[1] - b[1]);
    return {
      results: [
        { label: 'Cheapest heat', value: sorted[0][0] },
        ...costs.map(([name, c]) => ({ label: name, value: `${fixed(c, 1)}c/kWh` })),
      ],
      tables: [{ caption: 'Winter cost, cheapest first', head: ['Heating', 'Winter cost'], rows: sorted.map(([n, c]) => [n, money(heat * c / 100, 0)]) }],
      charts: [{ type: 'bar', title: 'Winter cost by heating type', labels: costs.map(([n]) => n), format: 'money', series: [{ name: 'Winter cost', values: costs.map(([, c]) => heat * c / 100) }] }],
      notes: ['Leaves out buying, installing and servicing the heater, and the daily charge for piped gas. Do not use unflued gas heaters in bedrooms, and always ventilate.'],
    };
  },
});
