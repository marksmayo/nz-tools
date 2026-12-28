import { month, MONTHS } from '../../lib/dates';
import { defineTool } from '../../lib/types';

/** Months to start each crop, by zone: warm, temperate, cool. A leading u means start under cover. */
const CROPS: Record<string, readonly [string, string, string]> = {
  'Asian greens': ['2 3 4 5 8 9 10', '2 3 4 8 9 10', '2 3 9 10 11'],
  'Beans': ['9 10 11 12 1 2', '10 11 12 1', '11 12'],
  'Beetroot': ['1 2 3 8 9 10 11 12', '1 2 9 10 11 12', '10 11 12 1'],
  'Broad beans': ['4 5 6 7', '4 5 6 7 8', '4 5 8 9'],
  'Broccoli and cabbage': ['1 2 3 4 7 8 9', '1 2 3 8 9 10', '12 1 2 9 10 11'],
  'Carrots': ['1 2 3 8 9 10 11 12', '1 2 9 10 11 12', '10 11 12 1'],
  'Courgettes': ['9 10 11 12 1', '10 11 12', '11 12'],
  'Garlic': ['5 6 7', '5 6 7', '5 6 7 8'],
  'Kūmara': ['10 11 12', '11 12', ''],
  'Lettuce': ['2 3 4 5 8 9 10 11', '1 2 3 9 10 11 12', '10 11 12 1 2'],
  'Onions': ['5 6 7 8', '6 7 8 9', '8 9 10'],
  'Peas': ['3 4 5 6 7 8 9', '3 7 8 9 10', '8 9 10 11 12'],
  'Potatoes': ['7 8 9 10 11', '8 9 10 11 12', '9 10 11 12'],
  'Pumpkin': ['9 10 11', '10 11', '11'],
  'Radishes': ['1 2 3 4 5 8 9 10 11 12', '1 2 3 4 8 9 10 11 12', '1 2 9 10 11 12'],
  'Silverbeet and spinach': ['2 3 4 5 8 9 10', '2 3 4 8 9 10', '1 2 3 9 10 11'],
  'Sweetcorn': ['9 10 11 12 1', '10 11 12', '11 12'],
  'Tomatoes': ['u7 u8 9 10 11 12', 'u8 u9 10 11 12', 'u8 u9 u10 11 12'],
};
const ZONES = { warm: 0, temperate: 1, cool: 2 } as const;
const start = (zone: keyof typeof ZONES, m: number, cover: boolean) =>
  Object.keys(CROPS).filter((c) => CROPS[c][ZONES[zone]].split(' ').includes(`${cover ? 'u' : ''}${m}`));
export default defineTool({
  slug: 'vegetable-planting',
  category: 'farm-garden',
  title: 'What to plant this month',
  summary: 'See which vegetables to sow or plant this month in warm, temperate or cool parts of New Zealand, and what comes next month.',
  keywords: ['what to plant this month nz', 'vegetable planting calendar nz', 'when to plant tomatoes nz', 'when to plant garlic nz'],
  inputs: {
    date: { type: 'date', label: 'Planting date', default: 'today' },
    zone: { type: 'select', label: 'Your climate', options: { warm: 'Warm: Northland, Auckland, Bay of Plenty, Gisborne', temperate: 'Temperate: Waikato to Wellington, Nelson, Marlborough', cool: 'Cool: Canterbury, West Coast, Otago, Southland, inland' }, default: 'temperate' },
  },
  how: [
    'The calendar is a general guide that combines common New Zealand gardening advice into three zones. Published calendars disagree by a month or more, so go by the seed packet and your own garden first.',
    'Months are for sowing outdoors or planting seedlings. Sow seed in trays 4 to 6 weeks before you want to plant seedlings out. Frost-tender crops such as tomatoes, beans, courgettes and kūmara must wait until frosts have finished.',
    'Your own spot matters: a coastal garden in Dunedin can be milder than an inland one in Taupō.',
  ],
  run({ date, zone }) {
    const m = month(date);
    const next = m % 12 + 1;
    const now = start(zone, m, false);
    const cover = start(zone, m, true);
    const names = (list: string[]) => list.join(', ') || 'Nothing in this list';
    return {
      results: [
        { label: 'Crops to start outside', value: `${now.length} in ${MONTHS[m - 1]}` },
        { label: 'Plant now', value: names(now) },
        { label: 'Start under cover', value: names(cover) },
        { label: 'New next month', value: names(start(zone, next, false).filter((c) => !now.includes(c))) },
      ],
      tables: [{ caption: 'Months for each crop in your climate', head: ['Crop', 'Months outside'], rows: Object.keys(CROPS).map((c) => [c, MONTHS.filter((_, i) => start(zone, i + 1, false).includes(c)).map((n) => n.slice(0, 3)).join(', ') || 'Greenhouse only']) }],
    };
  },
});
