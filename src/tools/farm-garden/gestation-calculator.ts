import { addDays, longDate, shortDate } from '../../lib/dates';
import { defineTool } from '../../lib/types';

const SPECIES = {
  cow: { name: 'Cow', days: 282 }, ewe: { name: 'Ewe', days: 147 }, doe: { name: 'Goat', days: 150 },
  hind: { name: 'Red deer hind', days: 233 }, mare: { name: 'Mare', days: 340 }, sow: { name: 'Sow', days: 114 },
  alpaca: { name: 'Alpaca', days: 342 }, dog: { name: 'Farm dog', days: 63 },
} as const;
export default defineTool({
  slug: 'gestation-calculator',
  category: 'farm-garden',
  title: 'Livestock gestation calculator',
  summary: 'Find when cows, ewes, goats, hinds, mares, sows, alpacas or farm dogs are due, from the first and last mating dates.',
  keywords: ['gestation calculator cow', 'lambing date calculator', 'calving date calculator nz', 'ewe gestation days'],
  inputs: {
    species: { type: 'select', label: 'Animal', options: { cow: 'Cow', ewe: 'Ewe', doe: 'Goat', hind: 'Red deer hind', mare: 'Mare', sow: 'Sow', alpaca: 'Alpaca', dog: 'Farm dog' }, default: 'cow' },
    start: { type: 'date', label: 'Mating starts', default: 'today' },
    weeks: { type: 'number', label: 'Length of mating', default: 10, min: 0, max: 30, integer: true, suffix: 'weeks', help: 'Use 0 for a single mating or AI date.' },
    own: { type: 'checkbox', label: 'Use my own gestation length', default: false },
    days: { type: 'number', label: 'Gestation length', default: 282, min: 50, max: 400, integer: true, suffix: 'days', showIf: { field: 'own', in: ['true'] } },
  },
  how: [
    'The due date is the mating date plus the gestation length. The built-in lengths are typical averages: cow 282 days, ewe 147, goat 150, red deer hind 233, mare 340, sow 114, alpaca 342 and dog 63.',
    'Breed, sire, age and number of offspring shift the date, and mares and alpacas vary by weeks. Enter your own figure if your breed society or vet gives one.',
  ],
  run({ species, start, weeks, own, days }) {
    const length = own ? days : SPECIES[species].days;
    const due = addDays(start, length);
    const last = addDays(due, weeks * 7);
    return {
      results: [
        { label: 'First due date', value: longDate(due) },
        { label: 'Last due date', value: longDate(last) },
        { label: 'Gestation length used', value: `${length} days` },
        { label: 'Start watching from', value: longDate(addDays(due, -Math.round(length * 0.035))) },
      ],
      tables: [{ caption: 'Due dates by mating week', head: ['Mated', 'Due'], rows: Array.from({ length: weeks + 1 }, (_, i) => [shortDate(addDays(start, i * 7)), shortDate(addDays(due, i * 7))]) }],
      notes: ['Call your vet if an animal is well past her date, or is straining without progress.'],
    };
  },
});
