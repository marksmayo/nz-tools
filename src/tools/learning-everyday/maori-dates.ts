import { day, longDate, month, MONTHS, weekday, WEEKDAYS, year } from '../../lib/dates';
import { maoriNumber } from '../../lib/learning-everyday';
import { defineTool } from '../../lib/types';

const STYLE = { reo: 'Māori names (Rāhina, Kohitātea)', loan: 'Names from English (Mane, Hānuere)' } as const;
const DAYS = {
  reo: ['Rātapu', 'Rāhina', 'Rātū', 'Rāapa', 'Rāpare', 'Rāmere', 'Rāhoroi'],
  loan: ['Rātapu', 'Mane', 'Tūrei', 'Wenerei', 'Tāite', 'Paraire', 'Hātarei'],
} as const;
const MONTH = {
  reo: ['Kohitātea', 'Huitanguru', 'Poutūterangi', 'Paengawhāwhā', 'Haratua', 'Pipiri', 'Hōngongoi', 'Hereturikōkā', 'Mahuru', 'Whiringa-ā-nuku', 'Whiringa-ā-rangi', 'Hakihea'],
  loan: ['Hānuere', 'Pēpuere', 'Māehe', 'Āperira', 'Mei', 'Hune', 'Hūrae', 'Ākuhata', 'Hepetema', 'Oketopa', 'Noema', 'Tīhema'],
} as const;

export default defineTool({
  slug: 'maori-dates',
  category: 'learning-everyday',
  title: 'Te reo Māori dates',
  summary: 'Write any date in te reo Māori, with the days of the week and months of the year in both sets of names and correct macrons.',
  keywords: ['date in maori', 'maori months of the year', 'days of the week in maori', 'te reo maori date for email'],
  inputs: {
    date: { type: 'date', label: 'Date', default: 'today' },
    style: { type: 'select', label: 'Names to use', options: STYLE, default: 'reo' },
  },
  how: [
    'The usual pattern is the day, then te, the date, o and the month: Rāpare, te 2 o Hōngongoi, 2020.',
    'There are two sets of names. Rāhina and Kohitātea are the Māori names in common use today, and Mane and Hānuere come from English. Both are correct, but keep to one set in a piece of writing.',
    'The Māori month names come from the maramataka, the lunar calendar, so they only roughly match the calendar months they are now used for.',
  ],
  sources: ['maori-language'],
  run({ date, style }) {
    const d = DAYS[style][weekday(date)];
    const m = MONTH[style][month(date) - 1];
    return {
      results: [
        { label: 'Full date', value: `${d}, te ${day(date)} o ${m}, ${year(date)}` },
        { label: 'Without the day', value: `Te ${day(date)} o ${m}, ${year(date)}` },
        { label: 'Day', value: d },
        { label: 'Month', value: m },
        { label: 'Year in words', value: maoriNumber(year(date)) },
        { label: 'In English', value: longDate(date) },
      ],
      tables: [
        { caption: 'Days of the week', head: ['English', 'Māori name', 'From English'], rows: WEEKDAYS.map((n, i) => [n, DAYS.reo[i], DAYS.loan[i]]) },
        { caption: 'Months of the year', head: ['English', 'Māori name', 'From English'], rows: MONTHS.map((n, i) => [n, MONTH.reo[i], MONTH.loan[i]]) },
      ],
    };
  },
});
