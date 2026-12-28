import { addDays, clock, longDate, minutes } from '../../lib/dates';
import { hm, num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const STATE = { frozen: 'Frozen', fresh: 'Fresh or already thawed' } as const;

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
    'Cook stuffing in a separate dish, because it slows the centre of the bird from reaching a safe temperature.',
  ],
  sources: ['mpi'],
  run({ people, each, state, date, serve }) {
    const kg = Math.ceil((people * each) / 500) / 2;
    const thaw = Math.ceil(kg / 2);
    const mins = kg * 40;
    const inAt = clock(minutes(serve) - 30 - mins);
    return {
      results: [
        { label: 'Turkey to buy', value: `${num(kg)} kg` },
        ...(state === 'frozen' ? [
          { label: 'Move to the fridge on', value: longDate(addDays(date, -thaw - 1)) },
          { label: 'Fridge thawing time', value: plural(thaw, 'day') },
        ] : []),
        { label: 'Roasting time', value: hm(mins) },
        { label: 'Put it in the oven at', value: inAt },
      ],
      notes: kg > 7 ? ['A bird this big may not fit a home oven. Two smaller turkeys cook faster and more evenly.'] : [],
    };
  },
});
