import { clock, minutes } from '../../lib/dates';
import { hm } from '../../lib/format';
import { defineTool } from '../../lib/types';

const STYLE = { plain: 'Whole, no stuffing', stuffed: 'Whole and stuffed', flat: 'Butterflied (spatchcock)' } as const;
/** Minutes per 500 g and extra minutes at 190°C. */
const RULE = { plain: [20, 20], stuffed: [20, 40], flat: [13, 10] } as const;

export default defineTool({
  slug: 'roast-chicken',
  category: 'food-cooking',
  title: 'Roast chicken timer',
  summary: 'Get the roasting time for a whole, stuffed or butterflied chicken from its size, plus when to start so dinner is on time.',
  keywords: ['roast chicken time per kg', 'how long to cook a size 16 chicken', 'stuffed chicken cooking time', 'butterflied chicken time'],
  inputs: {
    size: { type: 'number', label: 'Chicken size number', default: 16, min: 8, max: 35, integer: true, help: 'The size on the label is the weight in 100 g steps: size 16 is about 1.6 kg.' },
    style: { type: 'select', label: 'How it is cooked', options: STYLE, default: 'plain' },
    serve: { type: 'time', label: 'Serve at', default: '18:00' },
  },
  how: [
    'At 190°C conventional bake (170°C fan), allow 20 minutes per 500 g plus 20 minutes, with another 20 if it is stuffed. A butterflied chicken needs about 13 minutes per 500 g plus 10. These are cookbook rules of thumb.',
    'New Zealand Food Safety advises cooking poultry until the juices run clear, or to 75°C in the thickest part of the thigh. Stuffing must reach 75°C too. Do not wash raw chicken, because it spreads bacteria around the kitchen.',
  ],
  sources: ['mpi'],
  run({ size, style, serve }) {
    const [per, extra] = RULE[style];
    const mins = Math.round((size / 5) * per + extra);
    const out = minutes(serve) - 15;
    return {
      results: [
        { label: 'Roasting time', value: hm(mins) },
        { label: 'Put it in the oven at', value: clock(out - mins) },
        { label: 'Check it at', value: clock(out - 10) },
        { label: 'Rest before carving', value: '15 min' },
        { label: 'Safe centre temperature', value: '75°C' },
      ],
      tables: [{
        caption: `Times for common sizes, ${STYLE[style].toLowerCase()}`, head: ['Size', 'Weight', 'Time'],
        rows: [12, 14, 16, 18, 20, 22].map((s) => [`Size ${s}`, `${s / 10} kg`, hm((s / 5) * per + extra)]),
      }],
    };
  },
});
