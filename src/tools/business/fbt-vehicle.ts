import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

const BASIS = { cost: 'Cost price (5% a quarter)', book: 'Tax book value (9% a quarter)', boosted: 'Tax book value after Investment Boost (10.35%)' } as const;
const PERCENT = { cost: 5, book: 9, boosted: 10.35 };
/** Lowest tax book value allowed, however old the vehicle is. source: ird-fbt-values */
const LOWEST = { cost: 0, book: 8_333, boosted: 7_317 };

export default defineTool({
  slug: 'fbt-vehicle',
  category: 'business',
  title: 'FBT on a work vehicle',
  summary: 'Calculate quarterly fringe benefit tax on a work vehicle from its value, the days it is available privately and your rate.',
  keywords: ['fbt calculator nz', 'fbt on work vehicle', 'fringe benefit tax ute', 'company car fbt'],
  inputs: {
    value: { type: 'number', label: 'Vehicle value, including GST', default: 60_000, min: 1, max: 5_000_000, prefix: '$', help: 'What it cost, or its tax book value, depending on the next choice.' },
    basis: { type: 'select', label: 'Value used', options: BASIS, default: 'cost' },
    days: { type: 'number', label: 'Days available for private use in the quarter', default: 90, min: 0, max: 90, integer: true, suffix: 'days', help: 'Days it could be used privately count even if it was parked up. The most is 90.' },
    paid: { type: 'number', label: 'Employee contribution for the quarter', default: 0, min: 0, max: 100_000, prefix: '$' },
    rate: { type: 'select', label: 'FBT rate', options: { '63.93': '63.93% single rate', '49.25': '49.25% alternate rate' }, default: '63.93', help: 'The alternate rate needs a full calculation in the last quarter.' },
  },
  how: [
    'The taxable value is the vehicle value times the quarterly percentage, times days available out of 90, less anything the employee pays towards it. FBT is that amount times your rate.',
    'A tax book value below the minimum is lifted to it: $8,333, or $7,317 if you claimed Investment Boost. That is because the vehicle can still be used privately after its book value has run down.',
    'Work-related vehicles, emergency call-outs and business trips over 24 hours can be exempt for those days. FBT itself is a deductible cost, and GST adjustments are not included.',
    'These are the rules for 2026/27. A bill in Parliament in 2026 proposed replacing them for vehicles from 1 April 2027, so check with Inland Revenue for later quarters.',
  ],
  sources: ['ird-fbt-vehicles', 'ird-fbt-values'],
  run({ value, basis, days, paid, rate }) {
    const base = Math.max(value, LOWEST[basis]);
    const benefit = (base * PERCENT[basis] * days) / 90 / 100;
    const taxable = Math.max(0, benefit - paid);
    const fbt = (taxable * Number(rate)) / 100;
    return {
      results: [
        { label: 'FBT for the quarter', value: money(fbt) },
        { label: 'Taxable value', value: money(taxable) },
        { label: 'Same every quarter for a year', value: money(fbt * 4) },
        { label: 'FBT saved for each day it is unavailable', value: money((taxable > 0 ? (base * PERCENT[basis]) / 9000 : 0) * (Number(rate) / 100)) },
      ],
    };
  },
});
