import { addDays, clockDay, longDate, minutes } from '../../lib/dates';
import { hm, num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const STATE = { frozen: 'Frozen', fresh: 'Fresh or already thawed' } as const;

/** Rough limits for one bird, in kg. Bigger ones are hard to find, slow to thaw and cook unevenly. */
const BIRD = { min: 3, max: 8 };

export default defineTool({
  slug: 'turkey-calculator',
  category: 'food-cooking',
  title: 'Turkey size and thaw calculator',
  summary: 'Work out what size turkey to buy, the day to move it from freezer to fridge, and how long it takes to roast.',
  keywords: ['turkey size per person', 'how long to thaw a turkey', 'turkey cooking time nz', 'christmas turkey calculator'],
  inputs: {
    people: { type: 'number', label: 'People', default: 10, min: 1, max: 60, integer: true },
    each: { type: 'number', label: 'Raw weight per person', default: 500, min: 250, max: 1_000, suffix: 'g', help: 'Bone-in weight. 500 g gives a good serve with some leftovers.' },
    state: { type: 'select', label: 'Turkey is', options: STATE, default: 'frozen' },
    date: { type: 'date', label: 'Day you are eating', default: '2027-12-25' },
    serve: { type: 'time', label: 'Serve at', default: '13:00' },
  },
  how: [
    'Allow 500 g of raw, bone-in turkey for each person. Thaw it in the fridge, allowing 24 hours for every 2 kg, plus a spare day so it is ready on time. These are common rules of thumb.',
    'Roast at 160°C to 170°C for 40 minutes per kg, then rest for 30 minutes. New Zealand Food Safety advises cooking poultry until the juices run clear or the thickest part reaches 75°C. Never thaw it on the bench, and do not refreeze it raw.',
    'For a crowd, the total is shared between birds of up to 8 kg, because very large ones thaw and cook unevenly.',
    'Cook stuffing in a separate dish, because it slows the centre of the bird from reaching a safe temperature.',
  ],
  sources: ['mpi'],
  run({ people, each, state, date, serve }) {
    const total = Math.max(BIRD.min, (people * each) / 1000);
    const birds = Math.ceil(total / BIRD.max);
    const kg = Math.ceil((total / birds) * 2 - 1e-9) / 2;
    const thaw = Math.ceil(kg / 2);
    const mins = kg * 40;
    const inAt = clockDay(minutes(serve) - 30 - mins);
    return {
      results: [
        { label: 'Turkey to buy', value: birds === 1 ? `${num(kg)} kg` : `${birds} turkeys of ${num(kg)} kg each` },
        ...(state === 'frozen' ? [
          { label: 'Move to the fridge on', value: longDate(addDays(date, -thaw - 1)) },
          { label: 'Fridge thawing time', value: plural(thaw, 'day') },
        ] : []),
        { label: 'Roasting time', value: hm(mins) },
        { label: 'Put it in the oven at', value: inAt },
      ],
      notes: [
        ...(birds > 1 ? ['Times are for each bird. Two in one oven take longer, so allow extra time and swap the shelves halfway.'] : []),
        ...(total > (people * each) / 1000 ? ['Whole turkeys are rarely smaller than about 3 kg. A chicken or a turkey breast may suit a small group better.'] : []),
      ],
    };
  },
});
