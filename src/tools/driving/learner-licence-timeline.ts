import { addMonths, age, longDate, shortDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const NEW_RULES = '2027-01-25';
/** Earliest date a stage ends: the old period if it finishes before the new rules start, otherwise the new one. */
function stageEnd(start: string, oldMonths: number, newMonths: number): string {
  const old = addMonths(start, oldMonths);
  return old <= NEW_RULES ? old : [addMonths(start, newMonths), NEW_RULES].sort()[1];
}

export default defineTool({
  slug: 'learner-licence-timeline',
  category: 'driving',
  title: 'Driver licence timeline',
  summary: 'Find the earliest dates for your restricted and full car licence, including the rule changes from 25 January 2027.',
  keywords: ['restricted licence how long nz', 'when can I get my full licence nz', 'driver licence changes 2027', 'learner licence 12 months'],
  inputs: {
    born: { type: 'date', label: 'Date of birth', default: '2010-06-15' },
    learner: { type: 'date', label: 'Learner licence issued', default: '2026-09-01', help: 'The date you got it, or plan to.' },
    practice: { type: 'checkbox', label: 'I will do an approved practical course or log supervised practice', default: false, help: 'Cuts the learner period to 6 months for under-25s under the new rules.' },
    has: { type: 'checkbox', label: 'I already have my restricted licence', default: false },
    restricted: { type: 'date', label: 'Restricted licence issued', default: '2027-09-01', showIf: { field: 'has', in: ['true'] } },
  },
  how: [
    'You can get a learner licence at 16. If you are under 25, the new system from 25 January 2027 makes you hold a learner licence for 12 months, or 6 with an approved practical course or recorded supervised driving. The restricted period drops from 18 months to 12.',
    'If you are 25 or older, each stage stays at 6 months. Learner and restricted holders move to the new rules on 25 January 2027.',
    'We use your age at the start of each stage. If you turn 25 part way through, check with NZTA as you may be able to move sooner. Old-rule time cuts for defensive driving courses are left out.',
  ],
  sources: ['nzta-new-licence', 'nzta-licences'],
  run({ born, learner, practice, has, restricted }) {
    if (learner < addMonths(born, 192)) throw new ToolError('You must be at least 16 to get a learner licence. Check the two dates.');
    const over25 = (d: string) => d >= addMonths(born, 300);
    const earliest = stageEnd(learner, 6, over25(learner) || practice ? 6 : 12);
    if (has && restricted < addMonths(learner, 6)) throw new ToolError('A restricted licence comes at least 6 months after a learner licence. Check the two dates.');
    const start = has ? restricted : earliest;
    const full = over25(start) ? stageEnd(start, 6, 6) : stageEnd(start, 18, 12);
    const a = age(born, full);
    return {
      results: [
        { label: 'Earliest full licence', value: longDate(full) },
        { label: has ? 'Restricted licence held from' : 'Earliest restricted licence', value: longDate(start) },
        { label: 'Your age then', value: `${plural(a.years, 'year')} ${plural(a.months, 'month')}` },
        { label: 'Full licence practical test', value: full < NEW_RULES ? 'Needed' : 'No longer needed' },
      ],
      tables: [{ caption: 'Your timeline', head: ['Stage', 'From'], rows: [['Learner', shortDate(learner)], ['Restricted', shortDate(start)], ['Full', shortDate(full)]] }],
      notes: [
        'These are the earliest dates, assuming you pass the restricted test first time. Book ahead, as waits can be long.',
        'Demerit points while on a restricted licence can add 6 months under the new rules. NZTA is still finalising some details, so confirm your dates with its eligibility tool.',
      ],
    };
  },
});
