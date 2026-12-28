import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const GLYPHS: Record<string, string> = { '¼': '1/4', '½': '1/2', '¾': '3/4', '⅓': '1/3', '⅔': '2/3' };
/** Leading "1 1/2", "1/2", "1.5" or "500", then the rest of the line. */
const LINE = /^(?:(\d+)\s+)?(?:(\d+)\/(\d+)|(\d+(?:\.\d+)?))(.*)$/;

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
      help: 'Start each line with the amount. Fractions such as 1 1/2 are fine.',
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
      const text = line.replace(/(\d?)([¼½¾⅓⅔])/g, (_, before: string, g: string) => `${before} ${GLYPHS[g]}`).trim();
      const m = LINE.exec(text);
      if (!m) return [line, line];
      const [, whole, top, bottom, decimal, rest] = m;
      if (Number(bottom) === 0) throw new ToolError(`Check the fraction in "${line}". The bottom number cannot be 0.`);
      // "2 400 g cans" is a count followed by a size, so only the count scales.
      if (whole !== undefined && decimal !== undefined) {
        return keep(line, `${num(Number(whole) * scale)} x ${decimal}${rest}`);
      }
      const amount = decimal !== undefined ? Number(decimal) : Number(whole ?? 0) + Number(top) / Number(bottom);
      return keep(line, `${num(amount * scale)}${rest}`);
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
