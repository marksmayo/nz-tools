import { addDays, diffDays, longDate, shortDate, weekday } from '../../lib/dates';
import { SCHOOL_TERMS, schoolDays, termFor } from '../../lib/dates-time';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'school-terms',
  category: 'dates-time',
  title: 'School terms and holidays',
  summary: 'Check whether a date falls in a school term or the holidays, which week of term it is, and see all the 2027 and 2028 term dates.',
  keywords: ['school holidays 2027 nz', 'school term dates 2027', 'school terms 2028 nz', 'term 1 2027 start date'],
  inputs: { date: { type: 'date', label: 'Date', default: 'today' } },
  how: [
    'Term dates are the ones the Ministry of Education set for state and integrated schools in 2027 and 2028. Schools choose their own first day inside a range in Term 1, and can finish Term 4 before the last date shown.',
    'Week 1 is the calendar week that holds the first day of term. In Term 1 we count from the latest start date. Private schools and teacher-only days are not covered, so check with your school.',
  ],
  sources: ['school-terms'],
  run({ date }) {
    const term = termFor(date);
    const name = `Term ${term.term}, ${term.year}`;
    const maybe = date >= term.from && date < term.start;
    const inTerm = date >= term.start;
    const closed = schoolDays(date, date, 'none') === 0;
    const monday = (d: string) => addDays(d, -((weekday(d) + 6) % 7));
    const week = diffDays(monday(term.start), monday(date)) / 7 + 1;
    const status = maybe ? 'Depends on your school' : inTerm ? (closed ? `${name}, but schools are closed that day` : name) : 'School holidays';
    return {
      results: [
        { label: 'On this date', value: status },
        { label: 'Week of term', value: inTerm ? num(week) : 'Not in term' },
        { label: inTerm ? 'Term ends' : 'Next term starts', value: longDate(inTerm ? term.end : term.start) },
        { label: 'Next term', value: name },
      ].slice(0, inTerm ? 3 : 4),
      tables: [{
        caption: 'Term dates', head: ['Term', 'Starts', 'Ends', 'School days'],
        rows: SCHOOL_TERMS.map((t) => [`${t.year} Term ${t.term}`, t.from === t.start ? shortDate(t.start) : `${shortDate(t.from)} to ${shortDate(t.start)}`, `${t.term === 4 ? 'By ' : ''}${shortDate(t.end)}`, num(schoolDays(t.start, t.end, 'none'))]),
      }],
    };
  },
});
