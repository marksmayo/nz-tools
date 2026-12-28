import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'chicken-coop',
  category: 'farm-garden',
  title: 'Backyard chickens cost per egg',
  summary: 'Work out what your home-laid eggs cost once feed, bedding and the coop are counted, and how much space your hens need.',
  keywords: ['backyard chickens cost nz', 'cost per egg calculator', 'are backyard chickens worth it', 'coop size per hen'],
  inputs: {
    hens: { type: 'number', label: 'Hens', default: 4, min: 1, max: 100, integer: true },
    eggs: { type: 'number', label: 'Eggs per hen', default: 5, min: 0.1, max: 7, suffix: 'a week', help: 'Your average over a whole year. Hens slow down in winter and as they age.' },
    feed: { type: 'number', label: 'Feed per hen', default: 120, min: 10, max: 400, suffix: 'g a day', help: 'An estimate to replace.' },
    feedPrice: { type: 'number', label: 'Feed price', default: 1.8, min: 0, max: 20, prefix: '$', suffix: 'per kg', help: 'An estimate to replace.' },
    other: { type: 'number', label: 'Bedding, grit and treatments', default: 100, min: 0, max: 10_000, prefix: '$', suffix: 'a year' },
    setup: { type: 'number', label: 'Coop, hens and gear', default: 600, min: 0, max: 50_000, prefix: '$' },
    years: { type: 'number', label: 'Years to spread that over', default: 5, min: 1, max: 30, integer: true, suffix: 'years' },
    shop: { type: 'number', label: 'Shop price for a dozen', default: 10, min: 0, max: 50, prefix: '$', help: 'An estimate to replace with the eggs you would buy.' },
    space: { type: 'number', label: 'Coop floor per hen', default: 0.4, min: 0.1, max: 5, suffix: 'm²', help: 'An estimate. More is better, and they need an outdoor run as well.' },
  },
  how: [
    'Yearly cost is feed plus other running costs plus the coop and hens spread over the years you choose. Divide by eggs laid in 52 weeks.',
    'Your own time is not counted. Check your council’s bylaw before you buy: many limit the number of hens, ban roosters or set a distance from the fence.',
  ],
  run({ hens, eggs, feed, feedPrice, other, setup, years, shop, space }) {
    const laid = hens * eggs * 52;
    const food = hens * feed * 365 / 1000 * feedPrice;
    const cost = food + other + setup / years;
    const dozen = cost / laid * 12;
    return {
      results: [
        { label: 'Cost per dozen', value: money(dozen) },
        { label: 'Cost per egg', value: money(cost / laid) },
        { label: 'Eggs per year', value: num(laid, 0) },
        { label: 'Yearly cost', value: money(cost, 0) },
        { label: 'Compared with the shop', value: dozen <= shop ? `${money(shop - dozen)} a dozen cheaper` : `${money(dozen - shop)} a dozen dearer` },
        { label: 'Coop floor', value: `${num(hens * space)} m²` },
      ],
      charts: [{ type: 'bar', title: 'Where the money goes each year', labels: ['Feed', 'Other running costs', 'Coop and hens'], format: 'money', series: [{ name: 'Cost a year', values: [food, other, setup / years] }] }],
    };
  },
});
