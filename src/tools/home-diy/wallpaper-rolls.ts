import { fixed, money, num, plural } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'wallpaper-rolls',
  category: 'home-diy',
  title: 'Wallpaper roll calculator',
  summary: 'Find how many rolls of wallpaper to buy for a room, counting full drops and the paper lost to matching the pattern.',
  keywords: ['wallpaper calculator', 'how many rolls of wallpaper', 'wallpaper pattern repeat calculator'],
  inputs: {
    perimeter: { type: 'number', label: 'Distance around the walls', default: 14, min: 0.5, max: 200, suffix: 'm', help: 'Leave out full-height doors and windows. Keep in the parts above and below smaller ones.' },
    height: { type: 'number', label: 'Wall height', default: 2.4, min: 0.5, max: 10, suffix: 'm' },
    rollWidth: { type: 'number', label: 'Roll width', default: 0.53, min: 0.2, max: 2, suffix: 'm' },
    rollLength: { type: 'number', label: 'Roll length', default: 10.05, min: 1, max: 100, suffix: 'm' },
    repeat: { type: 'number', label: 'Pattern repeat', default: 0, min: 0, max: 200, suffix: 'cm', help: 'On the label. Enter 0 for no pattern to match.' },
    trim: { type: 'number', label: 'Trim for top and bottom', default: 10, min: 0, max: 50, suffix: 'cm' },
    price: { type: 'number', label: 'Price per roll', default: 80, min: 0, max: 2000, prefix: '$', help: 'Estimate to replace.' },
  },
  how: [
    'Each drop is the wall height plus trim, rounded up to a whole pattern repeat. The number of whole drops in a roll decides how many rolls you need.',
    'This assumes a straight match. A half-drop pattern can waste more, so ask the shop.',
  ],
  run({ perimeter, height, rollWidth, rollLength, repeat, trim, price }) {
    const raw = height + trim / 100;
    const cut = repeat === 0 ? raw : up((raw * 100) / repeat) * repeat / 100;
    const perRoll = Math.floor(rollLength / cut + 1e-9);
    if (perRoll === 0) throw new ToolError('One roll is shorter than a single drop. Check the wall height, pattern repeat and roll length.');
    const drops = up(perimeter / rollWidth);
    const rolls = up(drops / perRoll);
    return {
      results: [
        { label: 'Rolls to buy', value: plural(rolls, 'roll') },
        { label: 'Drops needed', value: num(drops) },
        { label: 'Length of each drop', value: `${fixed(cut)} m` },
        { label: 'Drops from each roll', value: num(perRoll) },
        { label: 'Cost', value: money(rolls * price) },
      ],
      notes: ['Buy all rolls from the same batch number, and get one extra for repairs because batches vary in colour.'],
    };
  },
});
