import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const DRAWS = { one: 'Once a week', two: 'Twice a week (Wednesday and Saturday)' } as const;
/** All ways to pick 6 of 40. */
const TOTAL = 3_838_380;
/** Ways one line can match: 6 winning numbers, 1 bonus, 33 others. */
const DIVISIONS: [string, string, number][] = [
  ['Division 1', '6 numbers', 1], ['Division 2', '5 numbers + bonus', 6], ['Division 3', '5 numbers', 198], ['Division 4', '4 numbers + bonus', 495],
  ['Division 5', '4 numbers', 7_920], ['Division 6', '3 numbers + bonus', 10_560], ['Division 7', '3 numbers', 109_120],
];
const POWERBALLS = 14;
const oneIn = (n: number) => `1 in ${num(n, n < 100 ? 1 : 0)}`;

export default defineTool({
  slug: 'lotto-odds',
  category: 'learning-everyday',
  title: 'Lotto odds calculator',
  summary: 'The real odds of winning each Lotto NZ and Powerball division, what your habit costs, and your chance over years of playing.',
  keywords: ['lotto odds nz', 'powerball odds nz', 'chances of winning lotto first division', 'how much do i spend on lotto'],
  inputs: {
    lines: { type: 'number', label: 'Lines in each draw', default: 10, min: 1, max: 1_000, integer: true },
    powerball: { type: 'checkbox', label: 'Playing Powerball', default: true },
    price: { type: 'number', label: 'Cost per line', default: 1.5, min: 0.1, max: 20, prefix: '$', help: 'Estimate, with Powerball. Check your own ticket.' },
    draws: { type: 'select', label: 'How often', options: DRAWS, default: 'one' },
    years: { type: 'number', label: 'Years of playing', default: 20, min: 1, max: 80, integer: true },
  },
  how: [
    'Lotto draws 6 numbers from 40, plus a bonus ball, so there are 3,838,380 possible lines. The odds for each division are counted from the ways to match the winning numbers and the bonus.',
    'Powerball went from 10 balls to 14 on 13 September 2026, so each Powerball division is 14 times harder than the same Lotto division. First division Powerball is about 1 in 53.7 million a line.',
    'The 2026 changes also added a Powerball Division 8 that pays $12. We could not confirm its matching rule, so it is left out here. The chance over time assumes 52 weeks a year and that every line in a draw is different.',
  ],
  sources: ['lotto-rules'],
  run({ lines, powerball, price, draws, years }) {
    const factor = powerball ? POWERBALLS : 1;
    const p = lines / (TOTAL * factor);
    const n = 52 * (draws === 'one' ? 1 : 2) * years;
    // expm1 and log1p keep tiny chances accurate.
    const ever = -Math.expm1(n * Math.log1p(-p));
    const wins = DIVISIONS.reduce((sum, [, , w]) => sum + w, 0);
    return {
      results: [
        { label: 'First division, each draw', value: oneIn(1 / p) },
        { label: `Chance over the ${years === 1 ? 'year' : 'years'}`, value: oneIn(1 / ever) },
        { label: 'You will have spent', value: money(n * lines * price, 0) },
        { label: 'Average spend for one first division win', value: money((price * lines) / p, 0) },
        { label: 'Any Lotto prize, divisions 1 to 7, per line', value: oneIn(TOTAL / wins) },
      ],
      tables: [{
        caption: 'Odds for one line', head: ['Division', 'Match', 'Lotto', 'With the Powerball'],
        rows: DIVISIONS.map(([d, m, w]) => [d, m, oneIn(TOTAL / w), oneIn((TOTAL * POWERBALLS) / w)]),
      }],
      notes: ['If gambling is causing you or your whānau trouble, call the Gambling Helpline free on 0800 654 655 or text 8006.'],
    };
  },
});
