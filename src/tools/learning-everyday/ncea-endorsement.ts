import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const TYPE = { certificate: 'Whole certificate', course: 'One course (subject)' } as const;

export default defineTool({
  slug: 'ncea-endorsement',
  category: 'learning-everyday',
  title: 'NCEA endorsement calculator',
  summary: 'See whether you have a Merit or Excellence endorsement for your NCEA certificate or a single course, and how many credits to go.',
  keywords: ['ncea excellence endorsement', 'merit endorsement how many credits', 'course endorsement 14 credits', 'ncea endorsed with merit'],
  inputs: {
    type: { type: 'select', label: 'Endorsement for', options: TYPE, default: 'certificate' },
    excellence: { type: 'number', label: 'Excellence credits', default: 32, min: 0, max: 300, integer: true, help: 'For a certificate, at that level or above.' },
    merit: { type: 'number', label: 'Merit credits', default: 24, min: 0, max: 300, integer: true },
    external: { type: 'number', label: 'External credits at Merit or better', default: 4, min: 0, max: 300, integer: true, showIf: { field: 'type', in: ['course'] } },
    externalE: { type: 'number', label: 'External credits at Excellence', default: 0, min: 0, max: 300, integer: true, showIf: { field: 'type', in: ['course'] } },
  },
  how: [
    'A certificate is endorsed with Excellence if 50 of its credits are at Excellence, or with Merit if 50 are at Merit or Excellence. The credits must be at the level of the certificate or above, and can be gained over more than one year.',
    'A course is endorsed when 14 credits in it are at Merit or better (or at Excellence) in one school year, with at least 3 of those from externally assessed standards and 3 from internally assessed ones. Some subjects, such as physical education, religious studies and visual arts at Level 3, are exempt from the split.',
    'These are the long-standing NZQA rules for NCEA. They do not apply to the qualifications that replace NCEA from 2028.',
  ],
  sources: ['nzqa', 'moe-new-quals'],
  run({ type, excellence, merit, external, externalE }) {
    const both = excellence + merit;
    if (type === 'certificate') {
      const award = excellence >= 50 ? 'Excellence endorsement' : both >= 50 ? 'Merit endorsement' : 'No endorsement yet';
      return {
        results: [
          { label: 'Result', value: award },
          { label: 'Merit or better', value: `${num(both)} of 50 credits` },
          { label: 'At Excellence', value: `${num(excellence)} of 50 credits` },
          { label: 'More Excellence credits for Excellence', value: num(Math.max(0, 50 - excellence)) },
        ],
      };
    }
    if (external > both || externalE > excellence || externalE > external) {
      throw new ToolError('External credits cannot be more than the credits at that grade. Check the external figures.');
    }
    const passes = (total: number, ext: number) => total >= 14 && ext >= 3 && total - ext >= 3;
    const award = passes(excellence, externalE) ? 'Excellence endorsement' : passes(both, external) ? 'Merit endorsement' : 'No endorsement yet';
    const row = (name: string, total: number, ext: number) => [name, `${total} of 14`, `${ext} of 3`, `${total - ext} of 3`];
    return {
      results: [
        { label: 'Result', value: award },
        { label: 'Merit or better', value: `${num(both)} of 14 credits` },
        { label: 'At Excellence', value: `${num(excellence)} of 14 credits` },
      ],
      tables: [{ caption: 'Course endorsement checks', head: ['Grade', 'Credits', 'External', 'Internal'], rows: [row('Merit or better', both, external), row('Excellence', excellence, externalE)] }],
    };
  },
});
