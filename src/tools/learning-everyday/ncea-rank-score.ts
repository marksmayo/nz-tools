import { num } from '../../lib/format';
import { lines } from '../../lib/learning-everyday';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'ncea-rank-score',
  category: 'learning-everyday',
  title: 'University rank score calculator',
  summary: 'Work out your NCEA rank score from your Level 3 Excellence, Merit and Achieved credits, and compare it with a course cut-off.',
  keywords: ['rank score calculator', 'ncea rank score', 'auckland university rank score', 'best 80 credits level 3'],
  inputs: {
    subjects: {
      type: 'textarea', label: 'Subject, then Excellence, Merit and Achieved credits',
      default: 'English 4 10 4\nCalculus 6 8 6\nPhysics 0 12 7\nBiology 0 8 10\nHistory 4 9 8',
      help: 'One approved Level 3 subject per line, up to five. Example: English 4 10 4',
    },
    goal: { type: 'number', label: 'Rank score you need', default: 200, min: 0, max: 320, integer: true, help: 'Look this up for your degree. It changes each year.' },
  },
  how: [
    'Only your best 80 credits at Level 3 count, from up to five approved subjects, with at most 24 credits from any one subject. Excellence credits are worth 4 points, Merit 3 and Achieved 2, so the most you can score is 320.',
    'This follows the University of Auckland method. Other universities use similar rules, some with extra weighting for certain subjects, so check their own calculator. A rank score is only used once you also have University Entrance.',
    'If you have fewer than 80 credits, the score is simply the points for the credits you have.',
  ],
  sources: ['auckland-rank-score'],
  run({ subjects, goal }) {
    const list = lines(subjects);
    if (list.length > 5) throw new ToolError('Only five approved subjects can count. Keep your best five.');
    const totals = [0, 0, 0];
    const rows = list.map((line) => {
      const m = /^(.*?)\s*(\d+)\s+(\d+)\s+(\d+)$/.exec(line);
      if (!m) throw new ToolError(`Could not read "${line}". Use the subject then three numbers, such as "English 4 10 4".`);
      let room = 24;
      const used = m.slice(2).map((v, i) => {
        const take = Math.min(room, Number(v));
        room -= take;
        totals[i] += take;
        return take;
      });
      return [m[1], ...used.map(String), num(used[0] * 4 + used[1] * 3 + used[2] * 2)];
    });
    let left = 80;
    let score = 0;
    totals.forEach((credits, i) => {
      const take = Math.min(left, credits);
      left -= take;
      score += take * (4 - i);
    });
    return {
      results: [
        { label: 'Rank score', value: num(score) },
        { label: 'Credits counted', value: `${80 - left} of 80` },
        { label: 'Compared with your goal', value: score >= goal ? `${num(score - goal)} above` : `${num(goal - score)} short` },
        { label: 'If you filled the gap with Achieved', value: num(score + left * 2) },
      ],
      tables: [{ caption: 'Credits used, best first, up to 24 a subject', head: ['Subject', 'Excellence', 'Merit', 'Achieved', 'Points'], rows }],
    };
  },
});
