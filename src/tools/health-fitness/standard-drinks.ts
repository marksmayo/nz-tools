import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'standard-drinks',
  category: 'health-fitness',
  title: 'NZ standard drinks calculator',
  summary: 'Find how many New Zealand standard drinks are in a can, bottle or glass from its size and alcohol percentage.',
  keywords: ['standard drinks calculator nz', 'how many standard drinks in a bottle of wine', 'standard drinks in a can of beer', '10 grams of alcohol'],
  inputs: {
    volume: { type: 'number', label: 'Size of the drink', default: 330, min: 1, max: 50_000, suffix: 'ml', help: 'A can is 330 ml, a bottle of wine is 750 ml.' },
    abv: { type: 'number', label: 'Alcohol by volume', default: 5, min: 0, max: 96, suffix: '%' },
    count: { type: 'number', label: 'How many', default: 1, min: 1, max: 1000, integer: true },
  },
  how: [
    'In New Zealand one standard drink holds 10 grams of pure alcohol. Alcohol weighs 0.789 g per ml, so standard drinks are litres times the alcohol percentage times 0.789.',
    'Other countries use different sizes: 8 g in the UK and 14 g in the US. The label on the bottle is the figure to trust if it differs slightly from this one.',
  ],
  sources: ['alcohol'],
  run({ volume, abv, count }) {
    const each = volume / 1000 * abv * 0.789;
    const common: [string, number, number][] = [
      ['Can of beer, 330 ml at 4%', 330, 4], ['Can of beer, 330 ml at 5%', 330, 5], ['Pint, 473 ml at 5%', 473, 5],
      ['Glass of wine, 150 ml at 13%', 150, 13], ['Bottle of wine, 750 ml at 13%', 750, 13],
      ['Spirits, 30 ml at 40%', 30, 40], ['Bottle of spirits, 1 L at 40%', 1000, 40],
    ];
    return {
      results: [
        { label: 'Standard drinks', value: num(each * count, 1) },
        { label: 'In each one', value: num(each, 1) },
        { label: 'Pure alcohol', value: `${num(each * count * 10, 0)} g` },
      ],
      tables: [{ caption: 'Common drinks', head: ['Drink', 'Standard drinks'], rows: common.map(([name, ml, a]) => [name, num(ml / 1000 * a * 0.789, 1)]) }],
      notes: ['Counting drinks cannot tell you whether you are safe or legal to drive. If you drink, do not drive.', 'For free, private help with alcohol, call the Alcohol Drug Helpline on 0800 787 797.'],
    };
  },
});
