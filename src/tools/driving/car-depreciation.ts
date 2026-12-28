import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'car-depreciation',
  category: 'driving',
  title: 'Car depreciation calculator',
  summary: 'Estimate what a car will be worth year by year, how much value it loses, and see the drop on a graph.',
  keywords: ['car depreciation calculator nz', 'how much will my car be worth', 'car value after 5 years'],
  inputs: {
    price: { type: 'number', label: 'Price paid or value today', default: 40_000, min: 1, max: 5_000_000, prefix: '$' },
    isNew: { type: 'checkbox', label: 'The car is brand new', default: true, help: 'Uses the higher first-year rate for year one.' },
    first: { type: 'number', label: 'First-year drop when new', default: 20, min: 0, max: 80, suffix: '%', help: 'Estimate. Depends heavily on the model.' },
    later: { type: 'number', label: 'Drop each later year', default: 13, min: 0, max: 80, suffix: '%', help: 'Estimate.' },
    years: { type: 'number', label: 'Years you will own it', default: 5, min: 1, max: 30, integer: true, suffix: 'years' },
  },
  how: ['Each year the car loses a percentage of what it was worth at the start of that year, so the dollar drop shrinks as it ages.', 'These rates estimate market value. They are not the Inland Revenue depreciation rates used for tax.'],
  run({ price, isNew, first, later, years }) {
    const values = [price];
    for (let y = 1; y <= years; y++) values.push(values[y - 1] * (1 - (isNew && y === 1 ? first : later) / 100));
    const end = values[years];
    return {
      results: [
        { label: 'Value at the end', value: money(end, 0) },
        { label: 'Value lost', value: money(price - end, 0) },
        { label: 'Share of value kept', value: pct((end / price) * 100, 1) },
        { label: 'Average loss a year', value: money((price - end) / years, 0) },
        { label: 'Loss in the first year', value: money(price - values[1], 0) },
      ],
      charts: [{ type: 'line', title: 'Value by year', labels: values.map((_, i) => String(i)), xLabel: 'Years', format: 'money', series: [{ name: 'Value', values }] }],
      notes: ['Mileage, condition, colour and demand all matter. Check recent listings for the same model before you buy or sell.'],
    };
  },
});
