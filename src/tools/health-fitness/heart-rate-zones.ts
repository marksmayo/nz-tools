import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const FORMULAS = { tanaka: '208 minus 0.7 x age', fox: '220 minus age', own: 'I know my maximum' } as const;
const ZONES = ['Very easy', 'Easy', 'Moderate', 'Hard', 'Very hard'];
export default defineTool({
  slug: 'heart-rate-zones',
  category: 'health-fitness',
  title: 'Heart rate zones calculator',
  summary: 'Find your five training zones in beats a minute from your age and resting heart rate, using the heart rate reserve method.',
  keywords: ['heart rate zones calculator', 'max heart rate by age', 'zone 2 heart rate', 'karvonen formula'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 100, integer: true, suffix: 'years', help: 'For adults only.' },
    resting: { type: 'number', label: 'Resting heart rate', default: 65, min: 30, max: 100, integer: true, suffix: 'bpm', help: 'Best measured before you get up in the morning.' },
    formula: { type: 'select', label: 'Maximum heart rate from', options: FORMULAS, default: 'tanaka' },
    own: { type: 'number', label: 'My maximum', default: 185, min: 110, max: 230, integer: true, suffix: 'bpm', showIf: { field: 'formula', in: ['own'] } },
  },
  how: [
    'Heart rate reserve is your maximum less your resting rate. Each zone is a share of that reserve added back to your resting rate: 50 to 60%, 60 to 70%, 70 to 80%, 80 to 90% and 90 to 100%.',
    'Age formulas are averages. Real maximums often differ by 10 beats or more either way, so use how you feel as well: you can talk in sentences in the easy zones and only a few words in the hard ones.',
    'Beta blockers and some other medicines lower heart rate and make these zones wrong. If you have a heart condition, are pregnant, or are new to hard exercise, check with your doctor first.',
  ],
  run({ age, resting, formula, own }) {
    const max = formula === 'own' ? own : formula === 'fox' ? 220 - age : 208 - 0.7 * age;
    const at = (share: number) => num(resting + (max - resting) * share, 0);
    const zone = (i: number) => `${at(0.5 + i / 10)} to ${at(0.6 + i / 10)} bpm`;
    return {
      results: [
        { label: 'Easy zone (zone 2)', value: zone(1) },
        { label: 'Maximum heart rate', value: `${num(max, 0)} bpm` },
        { label: 'Heart rate reserve', value: `${num(max - resting, 0)} bpm` },
      ],
      tables: [{ caption: 'Your five zones', head: ['Zone', 'Effort', 'Heart rate'], rows: ZONES.map((name, i) => [String(i + 1), name, zone(i)]) }],
      notes: ['Stop and call 111 if you have chest pain, faintness or bad breathlessness during exercise.'],
    };
  },
});
