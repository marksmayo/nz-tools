import { num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const LEVELS = { l1: 'Level 1', l2: 'Level 2', l3: 'Level 3' } as const;

export default defineTool({
  slug: 'ncea-credits',
  category: 'learning-everyday',
  title: 'NCEA credits tracker',
  summary: 'Check how many more credits you need for NCEA Level 1, 2 or 3, and whether you have met the literacy and numeracy co-requisite.',
  keywords: ['ncea credits calculator', 'how many credits to pass ncea level 2', 'ncea co-requisite', 'ncea literacy and numeracy'],
  inputs: {
    level: { type: 'select', label: 'Certificate you want', options: LEVELS, default: 'l2' },
    c1: { type: 'number', label: 'Level 1 credits', default: 65, min: 0, max: 300, integer: true, help: 'Leave out the co-requisite credits.' },
    c2: { type: 'number', label: 'Level 2 credits', default: 42, min: 0, max: 300, integer: true },
    c3: { type: 'number', label: 'Level 3 credits', default: 0, min: 0, max: 300, integer: true },
    reading: { type: 'checkbox', label: 'Passed the reading co-requisite (5 credits)', default: true, help: 'If you passed Te Reo Matatini (10 credits), tick reading and writing.' },
    writing: { type: 'checkbox', label: 'Passed the writing co-requisite (5 credits)', default: true },
    numeracy: { type: 'checkbox', label: 'Passed numeracy or Te Pāngarau (10 credits)', default: false },
  },
  how: [
    'Each NCEA certificate needs 60 credits at that level or higher, plus a separate 20 credit co-requisite: 10 in literacy or te reo matatini and 10 in numeracy or te pāngarau. You only need to pass the co-requisite once, and its credits do not count towards the 60.',
    'Credits from a lower level no longer count towards Level 2 or 3. That changed in 2024. Until the end of the transition period some other literacy and numeracy standards can also meet the co-requisite, so check your record with your school.',
    'NCEA is being replaced. The Ministry of Education plans a Foundational Award in 2028, the New Zealand Certificate of Education (Year 12) in 2029 and the New Zealand Advanced Certificate of Education (Year 13) in 2030. This tool covers NCEA only.',
  ],
  sources: ['nzqa', 'moe-new-quals'],
  run({ level, c1, c2, c3, reading, writing, numeracy }) {
    const counts = c3 + (level === 'l3' ? 0 : c2) + (level === 'l1' ? c1 : 0);
    const need = Math.max(0, 60 - counts);
    const coreq = (reading ? 5 : 0) + (writing ? 5 : 0) + (numeracy ? 10 : 0);
    const missing = [!reading && 'reading', !writing && 'writing', !numeracy && 'numeracy'].filter(Boolean).join(', ');
    return {
      results: [
        { label: 'Result', value: need === 0 && !missing ? `You have met ${LEVELS[level]}` : `Not yet: ${[need > 0 && plural(need, 'more credit'), missing && 'the co-requisite'].filter(Boolean).join(' and ')} to go` },
        { label: 'Credits that count', value: `${num(counts)} of 60` },
        { label: 'Credits still needed', value: num(need) },
        { label: 'Co-requisite', value: `${coreq} of 20 credits` },
        { label: 'Co-requisite still to pass', value: missing || 'None' },
      ],
      tables: [{
        caption: 'All three certificates', head: ['Certificate', 'Credits that count', 'Still needed'],
        rows: ([['Level 1', c1 + c2 + c3], ['Level 2', c2 + c3], ['Level 3', c3]] as const).map(([n, c]) => [n, num(c), num(Math.max(0, 60 - c))]),
      }],
    };
  },
});
