import { money, num } from '../../lib/format';
import { dollars, percent, whole } from '../../lib/saving-investing';
import { defineTool, type NumberField } from '../../lib/types';

const amount = (label: string, value: number, suffix: string, help?: string): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 1000, suffix, help });

export default defineTool({
  slug: 'water-usage',
  category: 'household-budget',
  title: 'Household water use and cost',
  summary: 'Estimate how many litres your home uses on showers, toilets, washing and the garden, and what it costs on a water meter.',
  keywords: ['water usage calculator nz', 'average water use per person nz', 'watercare bill calculator', 'water bill auckland'],
  inputs: {
    people: whole('People at home', 3, { min: 1, max: 30 }),
    minutes: amount('Shower time per person', 7, 'minutes a day'),
    flow: amount('Shower flow', 9, 'litres a minute', 'Time how long a 9 litre bucket takes to fill. Many older showers use 12 or more.'),
    flushes: amount('Toilet flushes per person', 5, 'a day'),
    flush: amount('Water per flush', 6, 'litres', 'Dual flush toilets use about 3 to 6 litres. Old single flush ones use up to 11.'),
    taps: amount('Taps, cooking and drinking per person', 25, 'litres a day', 'An estimate.'),
    loads: amount('Washing machine loads', 5, 'a week'),
    load: amount('Water per load', 80, 'litres', 'Front loaders use about 60, top loaders 100 or more. Check the water label.'),
    garden: amount('Hose or sprinkler', 60, 'minutes a week', 'Counted at 15 litres a minute, an estimate.'),
    price: dollars('Water price', 2.46, { max: 100, suffix: 'per 1,000 litres', help: 'Auckland (Watercare) price from 1 July 2026. Use 0 if your council charges through rates.' }),
    waste: dollars('Wastewater price', 4.28, { max: 100, suffix: 'per 1,000 litres' }),
    share: percent('Water counted as wastewater', 78.5),
    fixed: dollars('Fixed charge', 355.9, { max: 10_000, suffix: 'a year' }),
  },
  how: [
    'We add up litres for each use, turn them into a year, and apply the metered price. Wastewater is charged on a share of the water that comes in, 78.5% in Auckland.',
    'The default prices are Watercare\'s residential charges for Auckland from 1 July 2026, including GST. Many other councils charge a flat amount through rates, or a different metered price.',
    'Litres are estimates. Your meter gives the real figure: read it at the same time on two days and take one from the other. Leaks and dishwashers are not counted.',
  ],
  sources: ['watercare'],
  run({ people, minutes, flow, flushes, flush, taps, loads, load, garden, price, waste, share, fixed }) {
    const uses: [string, number][] = [
      ['Showers', people * minutes * flow], ['Toilets', people * flushes * flush], ['Taps', people * taps],
      ['Washing machine', (loads * load) / 7], ['Garden', (garden * 15) / 7],
    ];
    const day = uses.reduce((t, [, l]) => t + l, 0);
    const units = (day * 365) / 1000;
    const water = units * price;
    const wasteCost = (units * share * waste) / 100;
    return {
      results: [
        { label: 'Litres a day', value: `${num(day, 0)} litres` },
        { label: 'Per person a day', value: `${num(day / people, 0)} litres` },
        { label: 'Cost a year', value: money(water + wasteCost + fixed) },
        { label: 'Water charge', value: money(water) },
        { label: 'Wastewater charge', value: money(wasteCost + fixed) },
        { label: 'Water a year', value: `${num(units, 1)} cubic metres` },
      ],
      charts: [{
        type: 'bar', title: 'Where the water goes each day', labels: uses.map(([n]) => n), unit: 'litres',
        series: [{ name: 'Litres a day', values: uses.map(([, l]) => Math.round(l)) }],
      }],
    };
  },
});
