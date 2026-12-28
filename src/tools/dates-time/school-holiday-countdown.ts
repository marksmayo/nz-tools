import { addDays, diffDays, longDate } from '../../lib/dates';
import { REGION_OPTIONS, SCHOOL_TERMS, schoolDays, termFor } from '../../lib/dates-time';
import { num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'school-holiday-countdown',
  category: 'dates-time',
  title: 'School holiday countdown',
  summary: 'Count the days and actual school days left until the next New Zealand school holidays, or until school goes back.',
  keywords: ['days until school holidays nz', 'school holiday countdown', 'how many school days left', 'when does school go back nz'],
  inputs: {
    date: { type: 'date', label: 'Counting from', default: 'today' },
    region: { type: 'select', label: 'Region', options: REGION_OPTIONS, default: 'none', help: 'Takes out your anniversary day if it falls in term.' },
  },
  how: [
    'School days left counts weekdays from your date to the last day of term, today included. It leaves out public holidays, your anniversary day and Easter Tuesday, when schools close.',
    'Dates are for state and integrated schools in 2027 and 2028. Term 1 is counted from the latest start date and Term 4 to the latest finish, so your school may differ by a few days.',
  ],
  sources: ['school-terms', 'public-holidays'],
  run({ date, region }) {
    const term = termFor(date);
    const inTerm = date >= term.start;
    const next = SCHOOL_TERMS[SCHOOL_TERMS.indexOf(term) + 1];
    const back = !inTerm ? term.start : next ? next.start : undefined;
    const target = inTerm ? addDays(term.end, 1) : term.start;
    return {
      results: [
        { label: inTerm ? 'Days until the holidays' : 'Days until school starts', value: plural(diffDays(date, target), 'day') },
        { label: 'School days left this term', value: inTerm ? num(schoolDays(date, term.end, region)) : 'On holiday' },
        { label: inTerm ? 'Last day of term' : 'Next term ends', value: longDate(term.end) },
        { label: 'School goes back', value: back ? longDate(back) : 'Dates for 2029 not held' },
        { label: 'Break after that term', value: next ? plural(diffDays(term.end, next.start) - 1, 'day') : 'Not worked out' },
      ],
    };
  },
});
