import { num, pct } from '../../lib/format';
import { lines } from '../../lib/learning-everyday';
import { defineTool, ToolError } from '../../lib/types';

const TARGETS: [string, number][] = [['C- (pass)', 50], ['C+', 60], ['B-', 65], ['B+', 75], ['A-', 80], ['A+', 90]];

export default defineTool({
  slug: 'grade-needed',
  category: 'learning-everyday',
  title: 'Exam mark needed calculator',
  summary: 'Enter your marks so far and see what you need in the final exam to pass, or to reach the grade you are after.',
  keywords: ['what do i need on my final exam', 'final exam calculator nz', 'grade needed calculator', 'mark needed to pass'],
  inputs: {
    marks: {
      type: 'textarea', label: 'Assessment, weight % and your mark %', default: 'Essay 20 68\nMid-semester test 30 74',
      help: 'One per line. Example: Essay 20 68 means worth 20%, you got 68%.',
    },
    target: { type: 'number', label: 'Final mark you want', default: 75, min: 1, max: 100, suffix: '%' },
  },
  how: [
    'Your marks so far are multiplied by their weights. What is left of the 100% is treated as the exam, and the mark needed is the target less what you have banked, divided by the exam weight.',
    'Grade bands in the table are the ones most New Zealand universities use, but they do vary. Many courses also have a minimum exam mark, so check your course outline.',
  ],
  run({ marks, target }) {
    let weight = 0;
    let banked = 0;
    for (const line of lines(marks)) {
      const m = /(?:^|\s)(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)$/.exec(line);
      if (!m || Number(m[2]) > 100) throw new ToolError(`Could not read "${line}". Use a weight and a mark from 0 to 100, such as "Essay 20 68".`);
      weight += Number(m[1]);
      banked += (Number(m[1]) * Number(m[2])) / 100;
    }
    if (weight >= 100) throw new ToolError('The weights already reach 100%, so there is no exam left. Leave out the exam and check the weights.');
    const exam = 100 - weight;
    const need = (t: number) => ((t - banked) / exam) * 100;
    const show = (t: number) => (need(t) <= 0 ? 'Already there' : need(t) > 100 ? 'Out of reach' : pct(need(t), 1));
    return {
      results: [
        { label: 'You need in the exam', value: show(target) },
        { label: 'Exam is worth', value: pct(exam) },
        { label: 'Banked so far', value: `${num(banked)} of ${num(weight)}` },
        { label: 'Highest final mark possible', value: pct(banked + exam) },
      ],
      tables: [{ caption: 'Exam mark needed for each grade', head: ['Grade', 'Final mark', 'Exam mark needed'], rows: TARGETS.map(([g, t]) => [g, `${t}%`, show(t)]) }],
    };
  },
});
