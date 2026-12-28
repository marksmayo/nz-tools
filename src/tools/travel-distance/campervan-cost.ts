import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'campervan-cost',
  category: 'travel-distance',
  title: 'Campervan trip cost calculator',
  summary: 'Add up campervan hire, insurance, fuel, road user charges and campsites to see what a New Zealand trip costs in total and a day.',
  keywords: ['campervan hire cost nz', 'motorhome trip cost', 'campervan ruc nz', 'cost of campervanning new zealand'],
  inputs: {
    days: { type: 'number', label: 'Trip length', default: 10, min: 1, max: 365, integer: true, suffix: 'days' },
    people: { type: 'number', label: 'People', default: 2, min: 1, max: 8, integer: true },
    hire: { type: 'number', label: 'Hire rate', default: 180, min: 0, max: 2000, prefix: '$', suffix: 'a day', help: 'An estimate. Summer costs far more than winter. Use $0 for your own van.' },
    insurance: { type: 'number', label: 'Insurance to lower the excess', default: 35, min: 0, max: 500, prefix: '$', suffix: 'a day', help: 'An estimate.' },
    km: { type: 'number', label: 'Distance', default: 1500, min: 0, max: 50_000, suffix: 'km' },
    fuel: { type: 'select', label: 'Fuel', options: { diesel: 'Diesel', petrol: 'Petrol' }, default: 'diesel' },
    use: { type: 'number', label: 'Fuel use', default: 11, min: 1, max: 40, suffix: 'L/100 km' },
    price: { type: 'number', label: 'Fuel price', default: 3, min: 0.5, max: 10, prefix: '$', suffix: 'a litre', help: 'An estimate. Replace it with the current pump price.' },
    ruc: { type: 'number', label: 'Road user charges', default: RATES.ruc.light, min: 0, max: 1000, prefix: '$', suffix: 'per 1,000 km', help: 'The rate for diesel vehicles up to 3.5 tonnes. Hire firms may add a fee, and heavier vans pay more.', showIf: { field: 'fuel', in: ['diesel'] } },
    paid: { type: 'number', label: 'Nights at a holiday park', default: 6, min: 0, max: 365, integer: true, suffix: 'nights' },
    site: { type: 'number', label: 'Powered site for each person', default: 30, min: 0, max: 300, prefix: '$', suffix: 'a night', help: 'An estimate.' },
  },
  how: [
    'Hire and insurance are charged for each day. Nights are one fewer than days. Nights that are not at a holiday park are counted as free, so freedom camping must be allowed and your van certified self-contained.',
    'Diesel vehicles pay road user charges by distance. Petrol vehicles pay tax at the pump, so none is added.',
  ],
  sources: ['nzta-ruc'],
  run({ days, people, hire, insurance, km, fuel, use, price, ruc, paid, site }) {
    if (paid > days - 1) throw new ToolError(`A ${days} day trip has ${days - 1} nights. Lower the holiday park nights.`);
    const parts: [string, number][] = [
      ['Hire', days * hire], ['Insurance', days * insurance], ['Fuel', (km / 100) * use * price],
      ['Road user charges', fuel === 'diesel' ? (km / 1000) * ruc : 0], ['Campsites', paid * site * people],
    ];
    const total = parts.reduce((t, p) => t + p[1], 0);
    return {
      results: [
        { label: 'Total trip cost', value: money(total) },
        { label: 'Cost per day', value: money(total / days) },
        { label: 'Cost per person per day', value: money(total / days / people) },
        ...parts.map(([label, v]) => ({ label, value: money(v) })),
      ],
      charts: [{ type: 'bar', title: 'Where the money goes', labels: parts.map((p) => p[0]), format: 'money', series: [{ name: 'Cost', values: parts.map((p) => p[1]) }] }],
      notes: total > 0 ? [`Hire and insurance make up ${pct(((parts[0][1] + parts[1][1]) / total) * 100, 0)} of the total.`] : [],
    };
  },
});
