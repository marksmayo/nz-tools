import { RATES } from '../../data/rates';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'ruc-cost',
  category: 'driving',
  title: 'Road user charges (RUC) calculator',
  summary: 'Work out road user charges for a diesel, electric or plug-in hybrid vehicle, sold in units of 1,000 km.',
  keywords: ['ruc calculator nz', 'road user charges cost', 'ruc for electric cars', 'diesel road tax nz'],
  inputs: {
    type: {
      type: 'select', label: 'Vehicle', default: 'light',
      options: { light: 'Diesel or electric, 3.5 tonnes or less', plugin: 'Petrol plug-in hybrid', custom: 'Heavier vehicle or other rate' },
    },
    rate: { type: 'number', label: 'RUC rate', default: 100, min: 1, max: 2000, prefix: '$', suffix: 'per 1,000 km', help: 'Example only. Find your vehicle type and weight in the NZTA rates table.', showIf: { field: 'type', in: ['custom'] } },
    km: { type: 'number', label: 'Distance to cover', default: 11_000, min: 1, max: 1_000_000, suffix: 'km' },
    buys: { type: 'number', label: 'Purchases to spread it over', default: 1, min: 1, max: 100, integer: true },
    fee: { type: 'number', label: 'Transaction fee', default: 12.44, min: 0, max: 100, prefix: '$', help: 'Estimate for each online purchase. Check the current fee when you buy.' },
  },
  how: [
    `Light diesel and electric vehicles pay $${RATES.ruc.light} per 1,000 km and petrol plug-in hybrids pay $${RATES.ruc.petrolPlugIn}, including GST.`,
    'RUC is sold in whole units of 1,000 km, so the distance is rounded up. Each purchase also has a transaction fee.',
  ],
  sources: ['nzta-ruc'],
  run({ type, rate, km, buys, fee }) {
    const per = { light: RATES.ruc.light, plugin: RATES.ruc.petrolPlugIn, custom: rate }[type];
    const units = Math.ceil(km / 1000);
    const charges = units * per;
    const total = charges + buys * fee;
    return {
      results: [
        { label: 'Total to pay', value: money(total) },
        { label: 'RUC', value: money(charges) },
        { label: 'Fees', value: money(buys * fee) },
        { label: 'Units to buy', value: `${num(units)} x 1,000 km` },
        { label: 'Cost per kilometre', value: `${num((total / (units * 1000)) * 100)}c` },
      ],
      notes: ['Petrol cars and ordinary hybrids pay tax at the pump instead, so they do not need RUC.', 'Your RUC licence must cover the odometer reading at all times. Driving without it can bring fines and penalties.'],
    };
  },
});
