import { weight } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const PECTIN = {
  high: 'High pectin: plums, currants, feijoas, citrus, quince', medium: 'Medium: raspberries, apricots, blackberries', low: 'Low: strawberries, peaches, cherries, kiwifruit',
} as const;
/** Sugar per g of fruit, and lemon juice in tablespoons per kg. */
const RULE = { high: [1, 0], medium: [1, 2], low: [0.8, 4] } as const;
/** Finished jam is taken as 62% sugar and 1.33 g per ml. */
const SUGAR_SHARE = 0.62;
const DENSITY = 1.33;

export default defineTool({
  slug: 'jam-sugar',
  category: 'food-cooking',
  title: 'Jam sugar and jar calculator',
  summary: 'Turn a pile of fruit into jam: how much sugar and lemon juice to add, and how many jars to sterilise.',
  keywords: ['jam sugar to fruit ratio', 'how much sugar for plum jam', 'feijoa jam', 'how many jars of jam from 1kg fruit'],
  inputs: {
    fruit: { type: 'number', label: 'Prepared fruit', default: 1.5, min: 0.1, max: 50, suffix: 'kg', help: 'Weigh it after stoning and trimming.' },
    pectin: { type: 'select', label: 'Fruit type', options: PECTIN, default: 'high' },
    jar: { type: 'number', label: 'Jar size', default: 350, min: 50, max: 2_000, suffix: 'ml' },
  },
  how: [
    'High and medium pectin fruit uses the traditional equal weights of fruit and sugar. Low pectin fruit uses 800 g of sugar per kg, with extra lemon juice or a jam setting mix to help it set.',
    'Added sugar is taken as 62% of the finished jam, which gives the yield once the water has boiled off, and jam weighs about 1.33 g per ml. How long you boil it changes the result, so have a spare jar ready.',
    'Use sterilised jars and fill them while hot. Low-sugar jams do not keep the same way: store them in the fridge or freezer.',
  ],
  run({ fruit, pectin, jar }) {
    const [ratio, lemon] = RULE[pectin];
    const sugar = fruit * 1000 * ratio;
    const jam = sugar / SUGAR_SHARE;
    const jars = jam / DENSITY / jar;
    return {
      results: [
        { label: 'Sugar', value: weight(sugar) },
        { label: 'Jars to sterilise', value: num(Math.ceil(jars)) },
        { label: 'Jam made, about', value: weight(jam) },
        { label: 'Lemon juice', value: `${num(fruit * lemon, 1)} tbsp` },
        { label: 'Jars filled', value: num(jars, 1) },
      ],
    };
  },
});
