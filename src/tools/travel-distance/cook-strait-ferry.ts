import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

const fare = (label: string, value: number, help = 'An estimate, one way. Replace it with a quote for your date.') =>
  ({ type: 'number', label, default: value, min: 0, max: 5000, prefix: '$', help } as const);

export default defineTool({
  slug: 'cook-strait-ferry',
  category: 'travel-distance',
  title: 'Cook Strait ferry vs flying',
  summary: 'Compare taking your car on the Wellington to Picton ferry with flying across and hiring a car, for your group and trip length.',
  keywords: ['cook strait ferry cost', 'interislander or fly', 'wellington to picton ferry with car', 'bluebridge price'],
  inputs: {
    adults: { type: 'number', label: 'Adults', default: 2, min: 1, max: 12, integer: true },
    children: { type: 'number', label: 'Children', default: 2, min: 0, max: 12, integer: true },
    trip: { type: 'select', label: 'Trip', options: { return: 'Return', single: 'One way' }, default: 'return' },
    ferryCar: fare('Ferry fare for the car and driver', 250),
    ferryAdult: fare('Ferry fare for each extra adult', 75),
    ferryChild: fare('Ferry fare for each child', 40),
    flyAdult: fare('Airfare for each adult', 130),
    flyChild: fare('Airfare for each child', 110),
    transfers: fare('Airport transfers or parking for the trip', 80, 'An estimate for the whole group and the whole trip.'),
    hireDays: { type: 'number', label: 'Days of car hire if you fly', default: 5, min: 0, max: 90, integer: true, suffix: 'days' },
    hireRate: fare('Car hire a day', 80, 'An estimate with insurance. Set hire days to 0 if you do not need a car.'),
  },
  how: [
    'Ferry cost is the car and driver fare plus a fare for everyone else. Flying is an airfare for each person, transfers, and car hire on the other side. A return trip doubles the fares.',
    'Fares on both change with season, demand and vehicle size, so every price here is an estimate for you to replace. The sailing takes about 3 h 30 min, and vehicles check in about an hour before. Fuel is left out of both sides.',
  ],
  run({ adults, children, trip, ferryCar, ferryAdult, ferryChild, flyAdult, flyChild, transfers, hireDays, hireRate }) {
    const ways = trip === 'return' ? 2 : 1;
    const ferry = ways * (ferryCar + (adults - 1) * ferryAdult + children * ferryChild);
    const airfares = ways * (adults * flyAdult + children * flyChild);
    const fly = airfares + transfers + hireDays * hireRate;
    const gap = Math.abs(fly - ferry);
    return {
      results: [
        { label: 'Cheaper option', value: gap < 0.005 ? 'They cost the same' : `${ferry < fly ? 'Ferry' : 'Flying'} by ${money(gap)}` },
        { label: 'Ferry with your car', value: money(ferry) },
        { label: 'Flying and hiring', value: money(fly) },
        { label: 'Ferry cost per person', value: money(ferry / (adults + children)) },
        { label: 'Flying cost per person', value: money(fly / (adults + children)) },
      ],
      charts: [{
        type: 'stacked', title: 'What makes up each cost', labels: ['Ferry', 'Flying'], format: 'money',
        series: [
          { name: 'Fares', values: [ferry, airfares] }, { name: 'Transfers', values: [0, transfers] },
          { name: 'Car hire', values: [0, hireDays * hireRate] },
        ],
      }],
      notes: ['Check whether your hire company or insurer lets the car cross the strait before you book.'],
    };
  },
});
