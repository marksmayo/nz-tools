import { num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'sugar-intake',
  category: 'health-fitness',
  title: 'Sugar in teaspoons calculator',
  summary: 'Turn the grams of sugar on a food or drink label into teaspoons and compare your serving with World Health Organization advice.',
  keywords: ['sugar grams to teaspoons', 'how many teaspoons of sugar in coke', 'daily sugar limit nz', 'who sugar guideline'],
  inputs: {
    per100: { type: 'number', label: 'Sugars per 100 g or 100 ml', default: 10.6, min: 0, max: 100, suffix: 'g', help: 'Use the per 100 column of the nutrition panel.' },
    serve: { type: 'number', label: 'How much you have', default: 330, min: 1, max: 5000, suffix: 'g or ml' },
    times: { type: 'number', label: 'How often', default: 1, min: 0.1, max: 50, suffix: 'a day' },
    energy: { type: 'number', label: 'Energy you eat in a day', default: 8700, min: 5000, max: 20_000, suffix: 'kJ', help: '8,700 kJ is the average adult figure used on labels.' },
  },
  how: [
    'A level teaspoon is counted as 4 g of sugar, the figure WHO uses. Sugar has 17 kJ a gram, which gives its share of your day’s energy.',
    'WHO recommends keeping free sugars under 10% of energy, and says under 5%, about 6 teaspoons, has extra benefits. Free sugars are those added to food plus those in honey, syrup and fruit juice.',
    'Labels show total sugars, which include the natural sugar in milk and whole fruit. Those do not count as free sugars, so plain milk and fruit look worse here than they are.',
  ],
  sources: ['who-sugars'],
  run({ per100, serve, times, energy }) {
    const grams = per100 * serve / 100 * times;
    const share = grams * 17 / energy * 100;
    return {
      results: [
        { label: 'Teaspoons a day', value: num(grams / 4, 1) },
        { label: 'Sugar a day', value: `${num(grams, 1)} g` },
        { label: 'Share of your energy', value: pct(share, 1) },
        { label: 'Against WHO advice', value: share < 5 ? 'Under the 5% goal' : share < 10 ? 'Between 5% and 10%' : 'At or over the 10% limit' },
        { label: 'The 10% limit for you', value: `${num(energy / 170 / 4, 1)} teaspoons` },
      ],
      notes: ['The comparison counts only this one food or drink, not the rest of your day.'],
    };
  },
});
