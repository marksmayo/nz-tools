import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

/** "1 1/2", "1/2", "1.5" or "500". */
const AMOUNT = String.raw`\d+\s+\d+/\d+|\d+/\d+|\d*\.\d+|\d+`;
/** An amount or a range ("2-3", "10 to 12"), then the rest of the line. */
const LINE = new RegExp(String.raw`^(${AMOUNT})(?:(\s*[-–]\s*|\s+to\s+)(${AMOUNT}))?(.*)$`);
/** Thousands commas out, and fraction characters such as ½ and ⅛ written as 1/2 and 1/8. */
const tidy = (line: string) => line
  .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
  .replace(/[¼-¾⅐-⅞]/g, (g) => ` ${g.normalize('NFKD').replace('⁄', '/')}`)
  .trim();

export default defineTool({
  slug: 'recipe-scaler',
  category: 'food-cooking',
  title: 'Recipe scaler',
  summary: 'Paste an ingredient list and scale every amount up or down for the number of people you are feeding.',
  keywords: ['scale a recipe', 'double a recipe', 'halve recipe calculator', 'recipe converter servings'],
  inputs: {
    ingredients: {
      type: 'textarea', label: 'Ingredients, one per line',
      default: '500 g beef mince\n1 1/2 cups stock\n2 eggs\n1/2 tsp salt\nPepper to taste',
      help: 'Start each line with the amount. Fractions such as 1 1/2 and ranges such as 2-3 are fine.',
    },
    serves: { type: 'number', label: 'Recipe serves', default: 4, min: 1, max: 1_000 },
    want: { type: 'number', label: 'You are feeding', default: 10, min: 1, max: 1_000 },
  },
  how: [
    'Every amount at the start of a line is multiplied by the people you are feeding divided by the people the recipe serves. Lines with no amount are left alone.',
    'Scale salt, chilli, baking powder and yeast with care when you more than double a recipe: start with less and taste. Cooking time depends on the depth of the food, not the scale, so check early.',
  ],
  run({ ingredients, serves, want }) {
    const scale = want / serves;
    const done: string[] = [];
    const keep = (line: string, text: string) => {
      done.push(text);
      return [line, text];
    };
    const rows = ingredients.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
      const m = LINE.exec(tidy(line));
      if (!m) return [line, line];
      const size = (amount: string) => amount.split(/\s+/).reduce((sum, part) => {
        const [top, bottom = 1] = part.split('/').map(Number);
        if (bottom === 0) throw new ToolError(`Check the fraction in "${line}". The bottom number cannot be 0.`);
        return sum + top / bottom;
      }, 0);
      if (/\d{8}/.test(m[1] + m[3])) throw new ToolError(`The amount in "${line.slice(0, 40)}" is too big to scale.`);
      const [, first, joiner, second] = m;
      // "2 400 g cans" is a count followed by a size, so only the count scales.
      const rest = m[4].replace(/^\s+(?=\d)/, ' x ');
      const from = size(first);
      if (second === undefined) return keep(line, `${num(from * scale)}${rest}`);
      const to = size(second);
      // Some recipes write one and a half as "1-1/2".
      if (to < 1 && from >= 1) return keep(line, `${num((from + to) * scale)}${rest}`);
      return keep(line, `${num(from * scale)}${joiner}${num(to * scale)}${rest}`);
    });
    if (done.length === 0) throw new ToolError('No amounts found. Start each line with a number, such as "2 eggs".');
    return {
      results: [
        { label: 'Multiply by', value: num(scale) },
        { label: 'First amount becomes', value: done[0] },
        { label: 'Ingredients scaled', value: num(done.length) },
      ],
      tables: [{ caption: `Scaled for ${num(want)}`, head: ['Original', 'Use'], rows }],
    };
  },
});
