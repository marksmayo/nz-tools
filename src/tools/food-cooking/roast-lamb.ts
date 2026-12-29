import { clockDay, minutes } from '../../lib/dates';
import { hm } from '../../lib/format';
import { defineTool } from '../../lib/types';

const DONENESS = { rare: 'Medium rare', medium: 'Medium', well: 'Well done', slow: 'Slow roast, falling apart' } as const;
/** Oven, minutes per 500 g, extra minutes, centre temperature, rest. */
const RULE = {
  rare: [180, 20, 20, '60°C', 15], medium: [180, 25, 25, '65 to 70°C', 15],
  well: [180, 30, 30, '75°C', 15], slow: [150, 60, 60, '90°C or more', 20],
} as const;

export default defineTool({
  slug: 'roast-lamb',
  category: 'food-cooking',
  title: 'Roast lamb timer',
  summary: 'Work out how long to roast a leg or shoulder of lamb by weight and doneness, and when to put it in the oven.',
  keywords: ['roast lamb cooking time per kg', 'leg of lamb how long', 'slow roast lamb shoulder time', 'roast lamb nz'],
  inputs: {
    kg: { type: 'number', label: 'Weight', default: 2, min: 0.4, max: 6, suffix: 'kg' },
    doneness: { type: 'select', label: 'How you like it', options: DONENESS, default: 'medium' },
    serve: { type: 'time', label: 'Serve at', default: '18:30' },
  },
  how: [
    'The time is a set number of minutes for each 500 g plus one extra lot: 20 + 20 for medium rare, 25 + 25 for medium and 30 + 30 for well done at 180°C, or 60 + 60 at 150°C for a slow roast. These are standard cookbook rules of thumb.',
    'Boneless and rolled roasts, a cold start and a crowded oven all change the time. A meat thermometer in the thickest part, away from the bone, is the only reliable test.',
    'New Zealand Food Safety advises cooking rolled or stuffed meat to 75°C in the centre, because bacteria can be inside.',
  ],
  sources: ['mpi'],
  run({ kg, doneness, serve }) {
    const [oven, per, extra, centre, rest] = RULE[doneness];
    const mins = Math.round((kg / 0.5) * per + extra);
    const at = minutes(serve);
    return {
      results: [
        { label: 'Roasting time', value: hm(mins) },
        { label: 'Put it in the oven at', value: clockDay(at - rest - mins) },
        { label: 'Take it out at', value: clockDay(at - rest) },
        { label: 'Oven, conventional bake', value: `${oven}°C` },
        { label: 'Centre temperature', value: centre },
        { label: 'Rest before carving', value: `${rest} min` },
      ],
      tables: [{
        caption: 'Time for this weight', head: ['Doneness', 'Oven', 'Time'],
        rows: Object.entries(DONENESS).map(([k, name]) => {
          const [t, p, e] = RULE[k as keyof typeof RULE];
          return [name, `${t}°C`, hm((kg / 0.5) * p + e)];
        }),
      }],
    };
  },
});
