import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const KWH = { vented: 4, condenser: 4.2, heatpump: 1.8 } as const;
const NAMES = { vented: 'Vented', condenser: 'Condenser', heatpump: 'Heat pump' } as const;

export default defineTool({
  slug: 'dryer-vs-line',
  category: 'energy',
  title: 'Dryer or clothesline?',
  summary: 'See what your clothes dryer costs a load and a year, what the clothesline saves, and how dryer types compare.',
  keywords: ['clothes dryer running cost nz', 'heat pump dryer savings', 'clothesline vs dryer cost'],
  inputs: {
    loads: { type: 'number', label: 'Loads of washing', default: 5, min: 0.5, max: 100, suffix: 'a week' },
    type: { type: 'select', label: 'Dryer type', options: NAMES, default: 'vented' },
    line: { type: 'number', label: 'Loads you could line dry', default: 60, min: 0, max: 100, suffix: '%' },
    price: POWER_PRICE,
  },
  how: [
    'A full 7 kg load is counted at 4 kWh in a vented dryer, 4.2 kWh in a condenser and 1.8 kWh in a heat pump dryer. These are typical values, so check the energy label on yours.',
    'Line drying uses no power. Only the loads that still go in the dryer are charged.',
  ],
  sources: ['eeca'],
  run({ loads, type, line, price }) {
    const year = (t: keyof typeof KWH) => dollars(KWH[t] * loads * 52, price);
    const all = year(type);
    const saved = all * (line / 100);
    return {
      results: [
        { label: 'Clothesline saves', value: `${money(saved)} a year` },
        { label: 'Dryer cost a load', value: money(dollars(KWH[type], price)) },
        { label: 'Everything in the dryer', value: `${money(all)} a year` },
        { label: 'Still spent on the dryer', value: `${money(all - saved)} a year` },
        { label: 'Loads on the line', value: `${num(loads * 52 * line / 100, 0)} a year` },
      ],
      charts: [{ type: 'bar', title: 'Yearly cost by dryer, all loads', labels: Object.values(NAMES), format: 'money', series: [{ name: 'Cost a year', values: [year('vented'), year('condenser'), year('heatpump')] }] }],
      notes: ['Dry clothes outside or in a ventilated garage. Drying a load indoors releases litres of water into the house.'],
    };
  },
});
