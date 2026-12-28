import { RATES } from '../../data/rates';
import { TAX_RATE } from '../../lib/business';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

const LIMIT = 1_000;

export default defineTool({
  slug: 'low-value-asset',
  category: 'business',
  title: 'Asset under $1,000 write-off check',
  summary: 'Check whether you can deduct a purchase straight away or must depreciate it, and what you can claim this year.',
  keywords: ['low value asset write off nz', '$1000 asset threshold', 'instant asset write off nz', 'claim laptop on tax'],
  inputs: {
    price: { type: 'number', label: 'Price of each item, including GST', default: 1_099, min: 0.01, max: 10_000_000, prefix: '$' },
    quantity: { type: 'number', label: 'Bought together', default: 1, min: 1, max: 10_000, integer: true, suffix: 'items', help: 'The same kind of item from the same supplier at the same time.' },
    registered: { type: 'checkbox', label: 'I am registered for GST', default: true },
    boost: { type: 'checkbox', label: 'It is new, or new to New Zealand', default: true, help: 'Needed for Investment Boost.' },
    dv: { type: 'number', label: 'Diminishing value depreciation rate', default: 50, min: 0, max: 100, suffix: '%', help: 'An example. Use Inland Revenue’s depreciation rate finder.' },
    months: { type: 'number', label: 'Months owned this tax year', default: 6, min: 1, max: 12, integer: true, suffix: 'months' },
    tax: { type: 'select', label: 'Your tax rate', options: TAX_RATE, default: '28.0' },
  },
  how: [
    'Assets that cost $1,000 or less can be deducted in full in the year you buy them. The cost is before GST if you are registered, and including GST if you are not.',
    'Items with the same depreciation rate bought from the same supplier at the same time count together, so five $300 chairs are over the limit.',
    'Over the limit, a new asset gets an immediate 20% Investment Boost deduction and the other 80% is depreciated. Assets written off in full do not also get the boost. Reduce the claim for any private use.',
  ],
  sources: ['ird-business', 'ird-investment-boost'],
  run({ price, quantity, registered, boost, dv, months, tax }) {
    const gross = price * quantity;
    const cost = Math.round((registered ? gross / (1 + RATES.gst) : gross) * 100) / 100;
    const small = cost <= LIMIT;
    const upfront = small ? cost : boost ? cost * 0.2 : 0;
    const depreciation = small ? 0 : ((cost - upfront) * dv * months) / 1200;
    const claim = upfront + depreciation;
    return {
      results: [
        { label: 'What you can do', value: small ? 'Write it off in full this year' : 'Depreciate it over its life' },
        { label: 'Claim this year', value: money(claim) },
        { label: 'Tax saved this year', value: money((claim * Number(tax)) / 100) },
        { label: 'Cost that counts', value: money(cost) },
        { label: 'Left to claim later', value: money(cost - claim) },
      ],
      tables: small ? [] : [{ caption: 'Claim this year', head: ['Part', 'Amount'], rows: [['Investment Boost (20%)', money(upfront)], ['Depreciation', money(depreciation)]] }],
    };
  },
});
