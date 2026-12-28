import { addMonths, year } from '../../lib/dates';
import { defineTool, ToolError } from '../../lib/types';

const CUTOFF = { '03-31': '31 March', '04-30': '30 April', '05-31': '31 May', '06-30': '30 June', '07-31': '31 July' } as const;
const stage = (level: number) => (level <= 6 ? 'Primary' : level <= 8 ? 'Intermediate or full primary' : 'Secondary');
export default defineTool({
  slug: 'school-year-level',
  category: 'family-benefits',
  title: 'What school year will my child be in?',
  summary: 'Find the year level your child will be in for any calendar year, and when they reach Year 9 and finish Year 13.',
  keywords: ['what year will my child be in nz', 'school year level calculator nz', 'year level by age nz', 'year 0 or year 1'],
  inputs: {
    birth: { type: 'date', label: "Child's birth date", default: '2018-08-20' },
    target: { type: 'number', label: 'School year to check', default: 2027, min: 1960, max: 2060, integer: true },
    cutoff: { type: 'select', label: 'Turning 5 by this date counts as Year 1', options: CUTOFF, default: '03-31', help: 'An estimate to check with the school. Later starters are usually Year 0 and move to Year 1 the next January.' },
  },
  how: [
    'A child who turns five on or before the cut-off is counted as Year 1 that year. A child who turns five later is Year 0 until the end of that year. They move up one level each January.',
    'Schools make the final call on year level and practice varies, especially for birthdays between April and July. Year 7 and 8 may be at an intermediate, a full primary or a Year 7 to 13 school.',
  ],
  sources: ['school-start'],
  run({ birth, target, cutoff }) {
    const five = addMonths(birth, 60);
    const starts = year(five);
    if (target < starts) throw new ToolError(`They turn five in ${starts}, so they are not at school in ${target}. Choose a later year.`);
    const first = five.slice(5) <= cutoff ? starts : starts + 1;
    const level = target - first + 1;
    return {
      results: [
        { label: `Year level in ${target}`, value: level === 0 ? 'Year 0 (new entrant)' : level > 13 ? 'Finished Year 13' : `Year ${level}` },
        { label: 'School stage', value: level > 13 ? 'Left school' : stage(level) },
        { label: 'Year 1 in', value: String(first) },
        { label: 'Starts Year 9 in', value: String(first + 8) },
        { label: 'Year 13 in', value: String(first + 12) },
      ],
      tables: [{
        caption: 'Year level by calendar year', head: ['Calendar year', 'Year level', 'Stage'],
        rows: Array.from({ length: 13 }, (_, i) => [String(first + i), `Year ${i + 1}`, stage(i + 1)]),
      }],
    };
  },
});
