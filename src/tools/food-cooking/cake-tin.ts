import { num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const SHAPES = { round: 'Round', square: 'Square', rect: 'Rectangle' } as const;
const area = (shape: keyof typeof SHAPES, a: number, b: number) =>
  (shape === 'round' ? (Math.PI * a * a) / 4 : shape === 'square' ? a * a : a * b);

export default defineTool({
  slug: 'cake-tin',
  category: 'food-cooking',
  title: 'Cake tin size converter',
  summary: 'Swap a round, square or rectangular cake tin for the one you own and see how much to scale the recipe by.',
  keywords: ['cake tin conversion', 'round to square cake tin', '20cm to 23cm cake tin', 'cake pan size converter'],
  inputs: {
    fromShape: { type: 'select', label: 'Recipe tin shape', options: SHAPES, default: 'round' },
    fromSize: { type: 'number', label: 'Recipe tin width or diameter', default: 20, min: 5, max: 60, suffix: 'cm' },
    fromLength: { type: 'number', label: 'Recipe tin length', default: 30, min: 5, max: 80, suffix: 'cm', showIf: { field: 'fromShape', in: ['rect'] } },
    toShape: { type: 'select', label: 'Your tin shape', options: SHAPES, default: 'square' },
    toSize: { type: 'number', label: 'Your tin width or diameter', default: 20, min: 5, max: 60, suffix: 'cm' },
    toLength: { type: 'number', label: 'Your tin length', default: 30, min: 5, max: 80, suffix: 'cm', showIf: { field: 'toShape', in: ['rect'] } },
    eggs: { type: 'number', label: 'Eggs in the recipe', default: 3, min: 0, max: 40, integer: true },
  },
  how: [
    'The scale is the base area of your tin divided by the base area of the recipe tin, so the batter comes to the same depth. A round tin has pi/4 (79%) of the area of a square tin of the same width.',
    'Within about 10% you can use the recipe as written. The cake will be a little deeper or shallower, so check it a few minutes either side of the stated time.',
  ],
  run({ fromShape, fromSize, fromLength, toShape, toSize, toLength, eggs }) {
    const a = area(fromShape, fromSize, fromLength);
    const b = area(toShape, toSize, toLength);
    const scale = b / a;
    return {
      results: [
        { label: 'Multiply the recipe by', value: num(scale) },
        { label: 'Eggs to use', value: num(eggs * scale, 1) },
        { label: 'Depth if you do not scale', value: `${pct(100 / scale, 0)} of the recipe depth` },
        { label: 'Verdict', value: Math.abs(scale - 1) <= 0.1 ? 'Close enough to use the recipe as is' : scale > 1 ? 'Scale up, your tin is bigger' : 'Scale down, your tin is smaller' },
      ],
      tables: [{ caption: 'Tin base areas', head: ['Tin', 'Area'], rows: [['Recipe tin', `${num(a, 0)} cm²`], ['Your tin', `${num(b, 0)} cm²`]] }],
    };
  },
});
