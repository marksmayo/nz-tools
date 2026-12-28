import { fixed, num } from '../../lib/format';
import { lines } from '../../lib/learning-everyday';
import { defineTool, ToolError } from '../../lib/types';

const UNIS = { most: 'Auckland, Otago, Victoria and others (E = 0)', canterbury: 'Canterbury (E = -1)' } as const;
const POINTS: Record<string, number> = {
  'A+': 9, A: 8, 'A-': 7, 'B+': 6, B: 5, 'B-': 4, 'C+': 3, C: 2, 'C-': 1, D: 0, 'D+': 0, 'D-': 0, E: 0,
};
const letter = (gpa: number) => Object.keys(POINTS).find((g) => POINTS[g] <= Math.round(gpa));

export default defineTool({
  slug: 'gpa-calculator',
  category: 'learning-everyday',
  title: 'NZ university GPA calculator',
  summary: 'Calculate your GPA on the New Zealand 9-point scale, weighted by course points, and see the average grade it equals.',
  keywords: ['gpa calculator nz', 'auckland university gpa', '9 point gpa scale', 'otago gpa calculator'],
  inputs: {
    grades: {
      type: 'textarea', label: 'Courses, grades and points', default: 'STATS 101 B+ 15\nPSYCH 108 A- 15\nECON 151 B 15\nMATHS 108 C+ 15',
      help: 'One per line: name, grade, points. Leave out the points to use the figure below.',
    },
    points: { type: 'number', label: 'Points for a course with none listed', default: 15, min: 1, max: 240 },
    uni: { type: 'select', label: 'Grade scale', options: UNIS, default: 'most' },
  },
  how: [
    'Each grade has a number: A+ is 9, A is 8, A- is 7, and so on down to C- at 1. D grades are 0. The GPA is the sum of number times points, divided by the total points.',
    'An E is 0 at most universities on this scale, but -1 at the University of Canterbury. Some universities, scholarships and overseas schools use a different scale, so check before you quote a GPA. Leave out ungraded passes, because they are not counted.',
  ],
  sources: ['canterbury-grades'],
  run({ grades, points, uni }) {
    let total = 0;
    let sum = 0;
    const rows = lines(grades).map((line) => {
      const m = /^(?:(.*)\s)?([A-E][+-]?)(?:\s+(\d+(?:\.\d+)?))?$/i.exec(line);
      const grade = m?.[2].toUpperCase();
      if (!m || !grade || !(grade in POINTS)) throw new ToolError(`Could not read "${line}". End the line with a grade and points, such as "B+ 15".`);
      const pts = m[3] === undefined ? points : Number(m[3]);
      const value = grade === 'E' && uni === 'canterbury' ? -1 : POINTS[grade];
      total += pts;
      sum += value * pts;
      return [m[1] ?? 'Course', grade, num(pts), num(value)];
    });
    if (total === 0) throw new ToolError('The points add up to 0. Give at least one course some points.');
    const gpa = sum / total;
    return {
      results: [
        { label: 'GPA', value: `${fixed(gpa)} out of 9` },
        { label: 'Average grade, about', value: letter(gpa) ?? 'E' },
        { label: 'Total points', value: num(total) },
        { label: 'Courses', value: num(rows.length) },
      ],
      tables: [{ caption: 'Your courses', head: ['Course', 'Grade', 'Points', 'Grade value'], rows }],
    };
  },
});
