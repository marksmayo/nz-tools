import { pct, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

const greats = (n: number) => (n <= 3 ? 'great-'.repeat(n) : `${n} x great-`);
const ORDINAL = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Relationship of a person `them` steps below the shared ancestor to someone `you` steps below. */
function relation(you: number, them: number): string {
  if (you === 0 && them === 0) return 'Yourself';
  if (you === 0) return them === 1 ? 'Son or daughter' : cap(`${greats(them - 2)}grandchild`);
  if (them === 0) return you === 1 ? 'Parent' : cap(`${greats(you - 2)}grandparent`);
  if (you === 1 && them === 1) return 'Brother or sister';
  if (you === 1) return cap(`${greats(them - 2)}niece or nephew`);
  if (them === 1) return cap(`${greats(you - 2)}aunt or uncle`);
  const removed = Math.abs(you - them);
  return `${ORDINAL[Math.min(you, them) - 2]} cousin${removed === 0 ? '' : `, ${removed === 1 ? 'once' : removed === 2 ? 'twice' : `${removed} times`} removed`}`;
}
export default defineTool({
  slug: 'family-tree-relationship',
  category: 'family-benefits',
  title: 'Cousin and family relationship calculator',
  summary: 'Work out whether someone is your second cousin, cousin once removed or great-aunt by counting back to a shared ancestor.',
  keywords: ['cousin calculator', 'second cousin once removed', 'family relationship calculator', 'whakapapa relationship'],
  inputs: {
    you: { type: 'number', label: 'Generations from you to the shared ancestor', default: 2, min: 0, max: 12, integer: true, help: 'Parent 1, grandparent 2, great-grandparent 3. Use 0 if the ancestor is you.' },
    them: { type: 'number', label: 'Generations from them to the shared ancestor', default: 3, min: 0, max: 12, integer: true },
    half: { type: 'checkbox', label: 'You share only one ancestor, not a couple', default: false, help: 'For example, the same grandfather but different grandmothers.' },
  },
  how: [
    'Find the closest ancestor you both share and count the generations up to them from each person. The smaller number sets the cousin level (2 is first cousins, 3 is second cousins). The difference is how many times removed.',
    'Shared DNA is the average expected for blood relatives who share one line of descent. Real test results vary, especially for distant cousins. Whāngai, adoptive and step relationships are family without shared DNA.',
    'These are English terms. In te ao Māori, relationships follow generation and seniority, so words such as tuakana, teina, whaea and matua are used more widely.',
  ],
  run({ you, them, half }) {
    const direct = you === 0 || them === 0;
    const shared = 0.5 ** (you + them) * (direct || half ? 1 : 2) * 100;
    return {
      results: [
        { label: 'They are your', value: relation(you, them) },
        { label: 'You are their', value: relation(them, you) },
        { label: 'Half relationship', value: half && !direct ? 'Yes, through one shared ancestor' : 'No' },
        { label: 'Average shared DNA', value: pct(shared, 3) },
        { label: 'Steps between you', value: plural(you + them, 'generation') },
      ],
    };
  },
});
