import { money, num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Teaspoons per application: one each for face and neck, each arm, each leg, chest and back. */
const TSP = { swim: 7, shorts: 5, covered: 1 } as const;

export default defineTool({
  slug: 'sunscreen-amount',
  category: 'outdoors',
  title: 'How much sunscreen do I need?',
  summary: 'Work out how much sunscreen your family needs for a day, weekend or holiday, how many bottles to buy and the cost.',
  keywords: ['how much sunscreen', 'sunscreen amount per person', 'sunscreen teaspoons', 'sunscreen for family holiday nz'],
  inputs: {
    adults: { type: 'number', label: 'Adults', default: 2, min: 0, max: 50, integer: true },
    children: { type: 'number', label: 'Children', default: 2, min: 0, max: 50, integer: true },
    wear: { type: 'select', label: 'What you are wearing', options: { swim: 'Togs (whole body)', shorts: 'T-shirt and shorts', covered: 'Long sleeves and trousers (face and neck only)' }, default: 'shorts' },
    hours: { type: 'number', label: 'Hours outside each day', default: 4, min: 0.5, max: 16, suffix: 'hours' },
    days: { type: 'number', label: 'Days', default: 7, min: 1, max: 365, integer: true },
    childShare: { type: 'number', label: 'Amount for a child compared with an adult', default: 50, min: 10, max: 100, suffix: '%', help: 'Estimate. Use more for older children.' },
    bottle: { type: 'number', label: 'Bottle size', default: 200, min: 10, max: 2000, suffix: 'mL' },
    price: { type: 'number', label: 'Price per bottle', default: 20, min: 0, max: 500, prefix: '$', help: 'Estimate to replace.' },
  },
  how: [
    'An adult needs about 7 teaspoons (35 mL) to cover the whole body: one for the face, neck and ears, one for each arm and leg, one for the front and one for the back.',
    'Everyone puts it on at the start and again every 2 hours. Bottles are rounded up.',
  ],
  sources: ['health-nz'],
  run({ adults, children, wear, hours, days, childShare, bottle, price }) {
    const one = TSP[wear] * 5;
    const applications = Math.ceil(hours / 2);
    const total = one * (adults + (children * childShare) / 100) * applications * days;
    const bottles = Math.ceil(total / bottle);
    return {
      results: [
        { label: 'Sunscreen needed', value: `${num(total, 0)} mL` },
        { label: 'Bottles to buy', value: plural(bottles, 'bottle') },
        { label: 'Cost', value: money(bottles * price) },
        { label: 'Each adult, each time', value: `${one} mL (${plural(TSP[wear], 'teaspoon')})` },
        { label: 'Times a day', value: num(applications) },
      ],
      notes: ['Put it on again after swimming, sweating or towelling off, even if 2 hours have not passed. That is not counted here.', 'Use broad spectrum SPF 30 or higher and check the expiry date. Keep babies in the shade and ask your Plunket or Well Child nurse about sunscreen for them.'],
    };
  },
});
