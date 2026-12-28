import { energyCost, PETROL_PRICE } from '../../lib/driving';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'car-running-cost',
  category: 'driving',
  title: 'Total cost of owning a car',
  summary: 'Add up depreciation, fuel, insurance, rego, WoF, servicing and tyres to see what your car really costs a year and per km.',
  keywords: ['cost of owning a car nz', 'car running costs calculator nz', 'cost per km to run a car'],
  inputs: {
    km: { type: 'number', label: 'Distance a year', default: 11_000, min: 1, max: 500_000, suffix: 'km' },
    use: { type: 'number', label: 'Fuel use', default: 8, min: 0, max: 60, suffix: 'L/100 km' },
    price: PETROL_PRICE,
    value: { type: 'number', label: 'Car value now', default: 15_000, min: 0, max: 2_000_000, prefix: '$' },
    dep: { type: 'number', label: 'Value lost a year', default: 12, min: 0, max: 60, suffix: '%', help: 'Estimate. Newer cars lose more.' },
    insurance: { type: 'number', label: 'Insurance a year', default: 900, min: 0, max: 50_000, prefix: '$', help: 'Estimate. Use your own premium.' },
    rego: { type: 'number', label: 'Rego a year', default: 181.45, min: 0, max: 5000, prefix: '$', help: 'Reported fee for a petrol car from 1 July 2026. Diesel and electric cars pay about $249.' },
    ruc: { type: 'number', label: 'RUC per 1,000 km', default: 0, min: 0, max: 2000, prefix: '$', help: 'Enter 76 for a light diesel.' },
    wof: { type: 'number', label: 'WoF a year', default: 70, min: 0, max: 2000, prefix: '$', help: 'Estimate. Halve the fee if yours is every two years.' },
    service: { type: 'number', label: 'Servicing, repairs and tyres a year', default: 900, min: 0, max: 100_000, prefix: '$', help: 'Estimate.' },
  },
  how: ['Yearly costs are added together. Depreciation is the first-year drop in value at the rate you enter, and it is often the largest cost even though no bill arrives.', 'Loan interest, parking, tolls and fines are left out.'],
  sources: ['nzta-rego'],
  run({ km, use, price, value, dep, insurance, rego, ruc, wof, service }) {
    const rows: [string, number][] = [
      ['Depreciation', (value * dep) / 100], ['Fuel', energyCost(km, use, price)], ['Insurance', insurance],
      ['Rego, WoF and RUC', rego + wof + (km * ruc) / 1000], ['Servicing and tyres', service],
    ];
    const total = rows.reduce((t, [, c]) => t + c, 0);
    return {
      results: [
        { label: 'Total cost a year', value: money(total, 0) },
        { label: 'Cost a week', value: money(total / 52) },
        { label: 'Cost per kilometre', value: money(total / km) },
        { label: 'Cash cost without depreciation', value: money(total - rows[0][1], 0) },
      ],
      tables: [{ caption: 'Cost by item', head: ['Item', 'A year'], rows: rows.map(([n, c]) => [n, money(c, 0)]) }],
      charts: [{ type: 'bar', title: 'Where the money goes', labels: rows.map(([n]) => n), format: 'money', series: [{ name: 'Cost a year', values: rows.map(([, c]) => c) }] }],
    };
  },
});
