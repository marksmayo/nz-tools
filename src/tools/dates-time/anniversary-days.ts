import { anniversary, longDate, REGIONS, shortDate, weekday, WEEKDAYS, type Region } from '../../lib/dates';
import { defineTool } from '../../lib/types';

const MARKS: Record<Region, string> = {
  auckland: '29 January, nearest Monday', northland: '29 January, nearest Monday (same day as Auckland)',
  wellington: '22 January, nearest Monday', nelson: '1 February, nearest Monday', taranaki: 'Second Monday in March',
  otago: '23 March, nearest Monday', southland: 'Easter Tuesday', hawkesbay: 'Friday before Labour Day',
  marlborough: 'First Monday after Labour Day', southcanterbury: 'Fourth Monday in September',
  canterbury: 'Second Friday after the first Tuesday in November (Show Day)', westcoast: '1 December, nearest Monday',
  chathams: '30 November, nearest Monday',
};

export default defineTool({
  slug: 'anniversary-days',
  category: 'dates-time',
  title: 'Regional anniversary day finder',
  summary: 'Find the date of your regional anniversary day for any year to 2100, the rule behind it, and every other region on one list.',
  keywords: ['auckland anniversary day 2027', 'wellington anniversary day', 'canterbury show day date', 'regional anniversary days nz'],
  inputs: {
    region: { type: 'select', label: 'Region', options: REGIONS, default: 'auckland' },
    year: { type: 'number', label: 'Year', default: 2027, min: 2015, max: 2100, integer: true },
  },
  how: [
    'Each region has its own rule, usually the Monday nearest the founding date. Some regions moved their day to make a long weekend or avoid Easter.',
    'These rules match the national list on Employment New Zealand. Local practice differs in places. Otago has no single set day, and parts of Canterbury keep a different date. Your employment agreement or usual practice decides which day you get.',
  ],
  sources: ['public-holidays'],
  run({ region, year }) {
    const date = anniversary(region, year);
    const day = weekday(date);
    const all = (Object.keys(REGIONS) as Region[]).map((r) => ({ r, d: anniversary(r, year) })).sort((a, b) => a.d.localeCompare(b.d));
    return {
      results: [
        { label: 'Anniversary day', value: longDate(date) },
        { label: 'Rule', value: MARKS[region] },
        { label: 'Makes a long weekend', value: day === 2 ? 'Yes, it adds a fifth day to Easter' : `Yes, ${WEEKDAYS[day]} joins the weekend` },
        { label: 'The year after', value: longDate(anniversary(region, year + 1)) },
      ],
      tables: [{ caption: `All regions in ${year}`, head: ['Region', 'Date', 'Day'], rows: all.map(({ r, d }) => [REGIONS[r], shortDate(d), WEEKDAYS[weekday(d)]]) }],
    };
  },
});
