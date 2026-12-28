import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const LIMIT = 1_000;

export default defineTool({
  slug: 'import-duty-gst',
  category: 'business',
  title: 'Import GST and duty calculator',
  summary: 'Estimate the GST, duty and border charges on goods you buy from overseas, and the landed cost once they reach you.',
  keywords: ['import duty calculator nz', 'nz customs gst calculator', 'gst on overseas purchases', '$1000 import limit nz'],
  inputs: {
    goods: { type: 'number', label: 'Price of the goods in NZ dollars', default: 1_400, min: 0.01, max: 1_000_000_000, prefix: '$', help: 'Before overseas or New Zealand tax. Customs uses its own exchange rates.' },
    freight: { type: 'number', label: 'Shipping and insurance', default: 150, min: 0, max: 100_000_000, prefix: '$' },
    duty: { type: 'number', label: 'Duty rate', default: 0, min: 0, max: 100, suffix: '%', help: 'Many goods are free, while clothing and shoes are often 10%. Trade agreements can lower it. Check the Working Tariff.' },
    charges: { type: 'number', label: 'Border charges over $1,000, including GST', default: 59.58, min: 0, max: 100_000, prefix: '$', help: 'Customs and biosecurity levies. $59.58 is a courier company’s figure for air freight from April 2026. Broker and courier fees are extra.' },
  },
  how: [
    'Over $1,000: duty is charged on the goods, then 15% GST on the goods, shipping, insurance and duty together, plus border levies.',
    'At $1,000 or less: nothing is normally collected at the border, but most large overseas sellers must charge 15% GST at the checkout. The estimate assumes yours does. Alcohol and tobacco are always taxed at the border and are not covered.',
    'From 1 April 2026 Customs and biosecurity charges became goods levies, set separately for consignments over and under $1,000. If you are registered for GST you can usually claim back GST on business imports.',
  ],
  sources: ['customs-levies', 'ird-gst'],
  run({ goods, freight, duty, charges }) {
    const border = goods > LIMIT;
    const dutyPaid = border ? (goods * duty) / 100 : 0;
    const gst = (goods + freight + dutyPaid) * RATES.gst;
    const levies = border ? charges : 0;
    const added = dutyPaid + gst + levies;
    return {
      results: [
        { label: 'Landed cost', value: money(goods + freight + added) },
        { label: 'To pay at the border', value: money(border ? added : 0) },
        { label: 'GST', value: money(gst) },
        { label: 'Duty', value: money(dutyPaid) },
        { label: 'Tax and charges on top of the goods price', value: pct((added / goods) * 100, 1) },
      ],
      notes: border ? [] : ['GST is shown as charged by the seller. If they do not charge it, you pay nothing extra on most parcels this size.'],
    };
  },
});
