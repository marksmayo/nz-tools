import { money, num } from '../../lib/format';
import { dollars, percent } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

/** Grams in each unit. */
const UNITS = { g: 1, ozt: 31.1034768, oz: 28.349523125, kg: 1000 };

export default defineTool({
  slug: 'gold-silver-value',
  category: 'saving-investing',
  title: 'Gold and silver value calculator',
  summary: 'Work out what gold or silver jewellery, coins and bars are worth from the weight, purity and spot price in NZ dollars.',
  keywords: ['gold price calculator nz', 'scrap gold value', 'what is my gold worth', 'silver value nz', '9ct gold price per gram'],
  inputs: {
    metal: { type: 'select', label: 'Metal', options: { gold: 'Gold', silver: 'Silver' }, default: 'gold' },
    weight: { type: 'number', label: 'Weight', default: 10, min: 0.01, max: 1_000_000 },
    unit: { type: 'select', label: 'Weight unit', options: { g: 'Grams', ozt: 'Troy ounces', oz: 'Ordinary ounces', kg: 'Kilograms' }, default: 'g' },
    gold: {
      type: 'select', label: 'Gold purity', default: '375', showIf: { field: 'metal', in: ['gold'] },
      options: { '375': '9 carat (375)', '585': '14 carat (585)', '750': '18 carat (750)', '916.7': '22 carat (917)', '999.9': '24 carat (999.9)' },
    },
    silver: {
      type: 'select', label: 'Silver purity', default: '925', showIf: { field: 'metal', in: ['silver'] },
      options: { '800': '800 silver', '925': 'Sterling (925)', '999': 'Fine silver (999)' },
    },
    goldSpot: dollars('Gold spot price', 7000, { min: 1, suffix: 'per troy oz', help: 'A placeholder, not today\'s price. Look up the NZ dollar spot price.', showIf: { field: 'metal', in: ['gold'] } }),
    silverSpot: dollars('Silver spot price', 80, { min: 0.01, suffix: 'per troy oz', help: 'A placeholder, not today\'s price. Look up the NZ dollar spot price.', showIf: { field: 'metal', in: ['silver'] } }),
    offer: percent('Buyer pays', 80, { suffix: '% of metal value', help: 'An estimate. Get a few quotes, as offers vary a lot.' }),
  },
  how: [
    'Pure metal = weight x purity. Value = pure metal in grams / 31.1035 x the spot price per troy ounce.',
    'A troy ounce (31.1 g) is heavier than an ordinary ounce (28.35 g), so check which one your scales use.',
    'This is the melt value only. Stones, antiques, designer pieces and collectable coins can be worth much more. Second-hand dealers in New Zealand must be licensed and will ask for ID.',
  ],
  run({ metal, weight, unit, gold, silver, goldSpot, silverSpot, offer }) {
    const [purity, spot] = metal === 'gold' ? [Number(gold), goldSpot] : [Number(silver), silverSpot];
    const grams = weight * UNITS[unit];
    const pure = (grams * purity) / 1000;
    const value = (pure / UNITS.ozt) * spot;
    return {
      results: [
        { label: 'Metal value', value: money(value) },
        { label: 'Likely offer', value: money((value * offer) / 100) },
        { label: `Pure ${metal}`, value: `${num(pure)} g` },
        { label: 'Value per gram as it is', value: money(value / grams) },
      ],
    };
  },
});
