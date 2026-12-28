import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'university-entrance',
  category: 'learning-everyday',
  title: 'University Entrance checker',
  summary: 'Check your NCEA results against each University Entrance rule: Level 3, three approved subjects, literacy and numeracy.',
  keywords: ['university entrance requirements nz', 'ue requirements ncea', '14 credits three subjects level 3', 'ue literacy credits'],
  inputs: {
    level3: { type: 'checkbox', label: 'I have NCEA Level 3', default: false, help: '60 credits at Level 3 or above plus the 20 credit co-requisite.' },
    s1: { type: 'number', label: 'Approved subject 1: Level 3 credits', default: 18, min: 0, max: 100, integer: true },
    s2: { type: 'number', label: 'Approved subject 2: Level 3 credits', default: 16, min: 0, max: 100, integer: true },
    s3: { type: 'number', label: 'Approved subject 3: Level 3 credits', default: 11, min: 0, max: 100, integer: true },
    reading: { type: 'number', label: 'UE reading credits', default: 5, min: 0, max: 100, integer: true, help: 'From the UE literacy list, Level 2 or above.' },
    writing: { type: 'number', label: 'UE writing credits', default: 4, min: 0, max: 100, integer: true, help: 'From the UE literacy list, Level 2 or above.' },
    numeracy: { type: 'number', label: 'Numeracy credits', default: 10, min: 0, max: 100, integer: true, help: 'Level 1 or above, from the standards NZQA lists.' },
  },
  how: [
    'University Entrance needs all of these: NCEA Level 3, 14 credits at Level 3 in each of three approved subjects, 10 literacy credits at Level 2 or above (5 in reading and 5 in writing), and 10 numeracy credits at Level 1 or above.',
    'UE is the minimum for degree study. Many degrees also need a rank score or particular subjects, so check with the university.',
    'NZQA decides which subjects and standards are approved, and the lists change. Confirm your own record in your NZQA learner login or with your school. This tool covers NCEA, which is being replaced: the Year 13 qualification changes in 2030.',
  ],
  sources: ['nzqa-ue', 'moe-new-quals'],
  run({ level3, s1, s2, s3, reading, writing, numeracy }) {
    const checks: [string, string, boolean][] = [
      ['NCEA Level 3', level3 ? 'Yes' : 'No', level3],
      ...[s1, s2, s3].map((c, i): [string, string, boolean] => [`Approved subject ${i + 1}`, `${num(c)} of 14 credits`, c >= 14]),
      ['Literacy: reading', `${num(reading)} of 5 credits`, reading >= 5],
      ['Literacy: writing', `${num(writing)} of 5 credits`, writing >= 5],
      ['Numeracy', `${num(numeracy)} of 10 credits`, numeracy >= 10],
    ];
    const todo = checks.filter(([, , ok]) => !ok).map(([name]) => name);
    return {
      results: [
        { label: 'Result', value: todo.length === 0 ? 'You meet every University Entrance rule' : 'Not yet' },
        { label: 'Rules met', value: `${checks.length - todo.length} of ${checks.length}` },
        { label: 'Still to do', value: todo.join(', ') || 'Nothing' },
      ],
      tables: [{ caption: 'Rule by rule', head: ['Rule', 'You have', 'Met'], rows: checks.map(([n, v, ok]) => [n, v, ok ? 'Yes' : 'No']) }],
    };
  },
});
