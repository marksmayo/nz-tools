import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Name, kind, size in the base unit (m, kg, L, m²), and the unit to show first. */
const U = {
  inch: ['Inches', 'length', 0.0254, 'cm'], ft: ['Feet', 'length', 0.3048, 'm'], yd: ['Yards', 'length', 0.9144, 'm'], mi: ['Miles', 'length', 1609.344, 'km'],
  mm: ['Millimetres', 'length', 0.001, 'inch'], cm: ['Centimetres', 'length', 0.01, 'inch'], m: ['Metres', 'length', 1, 'ft'], km: ['Kilometres', 'length', 1000, 'mi'],
  oz: ['Ounces', 'weight', 0.028349523125, 'g'], lb: ['Pounds', 'weight', 0.45359237, 'kg'], st: ['Stone', 'weight', 6.35029318, 'kg'],
  g: ['Grams', 'weight', 0.001, 'oz'], kg: ['Kilograms', 'weight', 1, 'lb'], t: ['Tonnes', 'weight', 1000, 'lb'],
  floz: ['Fluid ounces (UK)', 'volume', 0.0284130625, 'ml'], pt: ['Pints (UK)', 'volume', 0.56826125, 'ml'], gal: ['Gallons (UK)', 'volume', 4.54609, 'l'], usgal: ['Gallons (US)', 'volume', 3.785411784, 'l'],
  ml: ['Millilitres', 'volume', 0.001, 'floz'], l: ['Litres', 'volume', 1, 'pt'],
  sqft: ['Square feet', 'area', 0.09290304, 'sqm'], acre: ['Acres', 'area', 4046.8564224, 'ha'], sqm: ['Square metres', 'area', 1, 'sqft'], ha: ['Hectares', 'area', 10_000, 'acre'],
} as const;
type Unit = keyof typeof U;
const UNITS = Object.fromEntries(Object.entries(U).map(([k, [name]]) => [k, name])) as Record<Unit, string>;

export default defineTool({
  slug: 'unit-converter',
  category: 'learning-everyday',
  title: 'Imperial to metric converter',
  summary: 'Convert feet, miles, pounds, stone, pints, gallons and acres to metric and back, with every matching unit in one table.',
  keywords: ['imperial to metric nz', 'feet to metres', 'pounds to kg', 'acres to hectares'],
  inputs: {
    amount: { type: 'number', label: 'Amount', default: 6, min: 0.0001, max: 1_000_000_000 },
    unit: { type: 'select', label: 'Convert from', options: UNITS, default: 'ft' },
  },
  how: [
    'Every imperial unit has an exact metric value: 1 inch is 25.4 mm, 1 pound is 0.45359237 kg, 1 UK gallon is 4.54609 litres and 1 acre is 0.40468564224 ha. The amount goes to the metric base unit and then to each other unit.',
    'US gallons are smaller than the UK (imperial) gallons once used in New Zealand, which matters when you read American fuel economy figures. New Zealand has been metric since the 1970s.',
  ],
  run({ amount, unit }) {
    const [, kind, size, first] = U[unit];
    const base = amount * size;
    const keys = (Object.keys(U) as Unit[]).filter((k) => U[k][1] === kind && k !== unit);
    const show = (k: Unit) => {
      const n = base / U[k][2];
      // A square foot is 0.000023 acres, not 0.
      return n < 0.001 ? n.toLocaleString('en-NZ', { maximumSignificantDigits: 3 }) : num(n, 4);
    };
    return {
      results: [
        { label: UNITS[first], value: show(first) },
        ...(unit === 'm' || unit === 'cm' ? [{ label: 'Feet and inches', value: `${num(Math.floor(Math.round(base / 0.0254) / 12))} ft ${Math.round(base / 0.0254) % 12} in` }] : []),
        ...(unit === 'kg' ? [{ label: 'Stone and pounds', value: `${num(Math.floor(Math.round(base / 0.45359237) / 14))} st ${Math.round(base / 0.45359237) % 14} lb` }] : []),
      ],
      tables: [{ caption: `${num(amount, 4)} ${UNITS[unit].toLowerCase()} in other units`, head: ['Unit', 'Amount'], rows: keys.map((k) => [UNITS[k], show(k)]) }],
    };
  },
});
