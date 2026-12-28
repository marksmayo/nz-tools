import { hm, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const DONENESS = { rare: 'Rare', mediumRare: 'Medium rare', medium: 'Medium', well: 'Well done' } as const;
/** Minutes a side for each cm of thickness, and centre temperature after resting. */
const RULE = { rare: [1, '50 to 55°C'], mediumRare: [1.4, '55 to 60°C'], medium: [1.8, '60 to 65°C'], well: [2.4, '70°C or more'] } as const;
const clockTime = (min: number) => {
  const s = Math.round((min * 60) / 15) * 15;
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
};

export default defineTool({
  slug: 'steak-timer',
  category: 'food-cooking',
  title: 'Steak timer',
  summary: 'Minutes per side for a steak from its thickness and how you like it done, with resting time and centre temperature.',
  keywords: ['how long to cook a steak', 'medium rare steak time', 'steak cooking times nz', 'scotch fillet cooking time'],
  inputs: {
    thickness: { type: 'number', label: 'Thickness', default: 2.5, min: 1, max: 6, suffix: 'cm' },
    doneness: { type: 'select', label: 'Doneness', options: DONENESS, default: 'mediumRare' },
  },
  how: [
    'Time per side is the thickness times a rate for each doneness: 1 minute per cm for rare, 1.4 for medium rare, 1.8 for medium and 2.4 for well done. It assumes a very hot pan or grill and a steak that is not fridge cold. The rates are rules of thumb, so use a thermometer if you have one.',
    'Rest for half the total cooking time, and at least 3 minutes.',
    'Searing kills bacteria on the outside of a whole steak. Rolled, mechanically tenderised or minced beef can carry bacteria inside, so New Zealand Food Safety advises cooking it right through to 75°C.',
  ],
  sources: ['mpi'],
  run({ thickness, doneness }) {
    const [rate, centre] = RULE[doneness];
    const side = thickness * rate;
    return {
      results: [
        { label: 'Each side', value: clockTime(side) },
        { label: 'Total cooking', value: clockTime(side * 2) },
        { label: 'Rest', value: hm(Math.max(3, side)) },
        { label: 'Centre temperature', value: centre },
      ],
      tables: [{
        caption: `Each side for a ${num(thickness)} cm steak`, head: ['Doneness', 'Each side', 'Centre'],
        rows: Object.entries(DONENESS).map(([k, name]) => {
          const [r, c] = RULE[k as keyof typeof RULE];
          return [name, clockTime(thickness * r), c];
        }),
      }],
      notes: thickness > 4 ? ['For a steak this thick, sear both sides then finish it in a 180°C oven so the outside does not burn.'] : [],
    };
  },
});
