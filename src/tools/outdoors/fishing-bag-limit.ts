import { num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Daily limit per person and minimum length in cm, from MPI guides. */
const LIMITS = {
  snapEast: ['Snapper, Auckland East (SNA1)', 7, 30], snapWest: ['Snapper, Auckland West', 10, 27],
  snapChallenger: ['Snapper, Challenger', 10, 25], kingChallenger: ['Kingfish, Challenger', 3, 75],
} as const satisfies Record<string, readonly [string, number, number]>;

export default defineTool({
  slug: 'fishing-bag-limit',
  category: 'outdoors',
  title: 'Fishing bag limit checker',
  summary: 'Check your group’s catch against the daily bag limit and minimum size for common species, or enter the limit for your area.',
  keywords: ['fishing bag limit nz', 'snapper limit auckland', 'how many fish can i take nz', 'kingfish size limit nz'],
  inputs: {
    rule: { type: 'select', label: 'Species and area', options: { snapEast: 'Snapper, Auckland East (SNA1)', snapWest: 'Snapper, Auckland West', snapChallenger: 'Snapper, Challenger', kingChallenger: 'Kingfish, Challenger', own: 'Another species or area' }, default: 'snapEast' },
    limit: { type: 'number', label: 'Daily limit per person', default: 20, min: 0, max: 300, integer: true, help: 'Look it up in the NZ Fishing Rules app, or text the species name to 9889.', showIf: { field: 'rule', in: ['own'] } },
    size: { type: 'number', label: 'Minimum length', default: 0, min: 0, max: 200, suffix: 'cm', help: 'Enter 0 if there is no minimum.', showIf: { field: 'rule', in: ['own'] } },
    people: { type: 'number', label: 'People fishing', default: 2, min: 1, max: 50, integer: true, help: 'Only count people who are actually fishing.' },
    fish: { type: 'number', label: 'Fish kept today', default: 8, min: 0, max: 2000, integer: true },
    smallest: { type: 'number', label: 'Smallest fish kept', default: 32, min: 1, max: 300, suffix: 'cm', help: 'Measure from the nose to the fork (V) of the tail.' },
  },
  how: [
    'The group total is the daily limit multiplied by the number of people fishing. The limit belongs to each person, so nobody may keep more than their own share.',
    'The listed limits come from Ministry for Primary Industries guides, checked in December 2026. Rules change during the year and by area, so confirm them before you fish.',
  ],
  sources: ['mpi'],
  run({ rule, limit, size, people, fish, smallest }) {
    const [name, each, min] = rule === 'own' ? ['Your species', limit, size] as const : LIMITS[rule];
    const allowed = each * people;
    const over = fish - allowed;
    const small = smallest < min && fish > 0;
    return {
      results: [
        { label: 'Your catch', value: over > 0 ? `${plural(over, 'fish', 'fish')} over the limit` : small ? 'Undersized fish kept' : 'Within these limits' },
        { label: 'Most your group can keep', value: num(allowed) },
        { label: 'Still allowed today', value: num(Math.max(0, -over)) },
        { label: 'Limit per person', value: num(each) },
        { label: 'Minimum length', value: min === 0 ? 'None' : `${num(min)} cm` },
      ],
      tables: [{ caption: 'Limits built into this tool', head: ['Species and area', 'Per person', 'Minimum length'], rows: Object.values(LIMITS).map(([n, l, m]) => [n, String(l), `${m} cm`]) }],
      notes: [
        `${name}: check the NZ Fishing Rules app, or text the species name to 9889, for the rule that applies today. Closures, rāhui and local rules are not covered here. Some mātaitai reserves have much lower limits, such as 5 snapper or 1 kingfish a person.`,
        'Many finfish also count towards a combined limit of 20 a person, which this tool does not add up. Limits also apply to what you have in your possession.',
        'Put undersized fish straight back in the water, alive or dead.',
      ],
    };
  },
});
