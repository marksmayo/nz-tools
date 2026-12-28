import { RATES } from '../../data/rates';
import { DIESEL_PRICE, energyCost, PETROL_PRICE } from '../../lib/driving';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'diesel-vs-petrol',
  category: 'driving',
  title: 'Diesel or petrol, with RUC',
  summary: 'Compare diesel and petrol running costs with road user charges included, and find the yearly distance where diesel wins.',
  keywords: ['diesel vs petrol nz', 'diesel road user charges worth it', 'diesel break even km'],
  inputs: {
    km: { type: 'number', label: 'Distance a year', default: 15_000, min: 0, max: 500_000, suffix: 'km' },
    dieselUse: { type: 'number', label: 'Diesel fuel use', default: 7.5, min: 1, max: 60, suffix: 'L/100 km' },
    diesel: DIESEL_PRICE,
    petrolUse: { type: 'number', label: 'Petrol fuel use', default: 10.5, min: 1, max: 60, suffix: 'L/100 km' },
    petrol: PETROL_PRICE,
    fixed: { type: 'number', label: 'Extra yearly cost of diesel', default: 250, min: 0, max: 20_000, prefix: '$', help: 'Estimate for dearer servicing and rego. A diesel car rego is about $67 a year more.' },
  },
  how: [`Diesel costs its fuel plus road user charges of $${RATES.ruc.light} per 1,000 km for a vehicle of 3.5 tonnes or less. Petrol has its road tax in the pump price.`, 'The break-even is the extra yearly cost of the diesel divided by its saving per kilometre.'],
  sources: ['nzta-ruc'],
  run({ km, dieselUse, diesel, petrolUse, petrol, fixed }) {
    const d = energyCost(1, dieselUse, diesel) + RATES.ruc.light / 1000;
    const p = energyCost(1, petrolUse, petrol);
    const costD = d * km + fixed;
    const costP = p * km;
    const labels = Array.from({ length: 9 }, (_, i) => String(i * 5000));
    return {
      results: [
        { label: 'Cheaper at your distance', value: `${costD < costP ? 'Diesel' : 'Petrol'}, by ${money(Math.abs(costD - costP), 0)} a year` },
        { label: 'Break-even distance', value: p > d ? `${num(fixed / (p - d), 0)} km a year` : 'Petrol is cheaper at any distance' },
        { label: 'Diesel per 100 km with RUC', value: money(d * 100) },
        { label: 'Petrol per 100 km', value: money(p * 100) },
        { label: 'Diesel a year', value: money(costD, 0) },
        { label: 'Petrol a year', value: money(costP, 0) },
      ],
      charts: [{
        type: 'line', title: 'Yearly cost by distance', labels, xLabel: 'Kilometres a year', format: 'money',
        series: [{ name: 'Diesel', values: labels.map((l) => d * Number(l) + fixed) }, { name: 'Petrol', values: labels.map((l) => p * Number(l)) }],
      }],
    };
  },
});
