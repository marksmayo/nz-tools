import { addDays, diffDays, longDate } from '../../lib/dates';
import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

/** Weeks to sow indoors before the last frost, weeks after it to plant out, and days from planting to harvest. */
const PLANTS = {
  tomato: { name: 'Tomatoes', sow: 8, out: 2, days: 80 },
  pepper: { name: 'Peppers and chillies', sow: 9, out: 3, days: 90 },
  courgette: { name: 'Courgettes', sow: 3, out: 1, days: 55 },
  pumpkin: { name: 'Pumpkin', sow: 3, out: 2, days: 110 },
  corn: { name: 'Sweetcorn', sow: 2, out: 2, days: 85 },
  beans: { name: 'Dwarf beans', sow: 2, out: 1, days: 60 },
  basil: { name: 'Basil', sow: 4, out: 2, days: 50 },
} as const;
export default defineTool({
  slug: 'frost-dates',
  category: 'farm-garden',
  title: 'Frost date planner',
  summary: 'Count back from your last spring frost to find when to sow tomatoes, pumpkins and other tender crops, and if they will ripen in time.',
  keywords: ['last frost date nz', 'when to sow tomato seeds nz', 'frost free growing season', 'first frost date planner'],
  inputs: {
    last: { type: 'date', label: 'Your last spring frost', default: '2027-10-15', help: 'This is only a starting estimate. Ask a neighbour or garden centre, because frost dates change from street to street.' },
    first: { type: 'date', label: 'Your first autumn frost', default: '2028-05-01', help: 'Also an estimate to replace.' },
    crop: { type: 'select', label: 'Crop', options: { tomato: 'Tomatoes', pepper: 'Peppers and chillies', courgette: 'Courgettes', pumpkin: 'Pumpkin', corn: 'Sweetcorn', beans: 'Dwarf beans', basil: 'Basil' }, default: 'tomato' },
    safety: { type: 'number', label: 'Extra days to be careful', default: 0, min: 0, max: 60, integer: true, suffix: 'days' },
  },
  how: [
    'Seed is started a set number of weeks before your last frost, and seedlings go out one to three weeks after it, once the soil has warmed. Ripening time is counted from planting out.',
    'Sowing and ripening times are general guides, so use the seed packet if it differs. We do not list frost dates by town because averages hide big differences between valley floors, slopes and the coast.',
    'An average last frost still leaves about an even chance of a later one. Keep frost cloth ready.',
  ],
  run({ last, first, crop, safety }) {
    const season = diffDays(last, first);
    if (season < 1 || season > 365) throw new ToolError('The autumn frost must come after the spring frost and within a year of it.');
    const p = PLANTS[crop];
    const out = addDays(last, p.out * 7 + safety);
    const ripe = addDays(out, p.days);
    const latest = addDays(first, -p.days);
    return {
      results: [
        { label: 'Sow under cover', value: longDate(addDays(out, -(p.sow + p.out) * 7)) },
        { label: 'Plant outside from', value: longDate(out) },
        { label: 'First harvest about', value: longDate(ripe) },
        { label: 'Latest planting date', value: latest >= out ? longDate(latest) : 'Season is too short outdoors' },
        { label: 'Frost-free days', value: num(season) },
      ],
      notes: ripe > first ? [`${p.name} may not ripen before your first autumn frost. Try a greenhouse, a tunnel or a faster variety.`] : [],
    };
  },
});
