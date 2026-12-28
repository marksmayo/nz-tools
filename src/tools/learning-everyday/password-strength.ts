import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Common words and patterns, checked after undoing swaps such as @ for a. */
const COMMON = ['password', 'qwerty', 'letmein', 'welcome', 'admin', 'iloveyou', 'monkey', 'dragon', 'football', 'rugby', 'allblacks', 'aotearoa', 'newzealand', 'kiwi', 'auckland', 'wellington', 'christchurch', 'summer', 'winter', 'secret'];
const SWAPS: Record<string, string> = { '@': 'a', 4: 'a', 3: 'e', 1: 'i', '!': 'i', 0: 'o', $: 's', 5: 's' };
const POOLS: [RegExp, number][] = [[/[a-z]/, 26], [/[A-Z]/, 26], [/\d/, 10], [/[^a-zA-Z\d]/, 33]];
const MINUTE = 60, HOUR = 3_600, DAY = 86_400, YEAR = 31_557_600;
function duration(s: number): string {
  if (s < 1) return 'Under a second';
  if (s < MINUTE) return `${num(s, 0)} seconds`;
  if (s < HOUR) return `${num(s / MINUTE, 0)} minutes`;
  if (s < DAY) return `${num(s / HOUR, 0)} hours`;
  if (s < YEAR) return `${num(s / DAY, 0)} days`;
  return s < YEAR * 1e6 ? `${num(s / YEAR, 0)} years` : 'Over a million years';
}

export default defineTool({
  slug: 'password-strength',
  category: 'learning-everyday',
  title: 'Password strength checker',
  summary: 'Estimate how long a password would take to crack and how to improve it. It runs only in your browser and is never sent anywhere.',
  keywords: ['password strength checker', 'how strong is my password', 'how long to crack a password', 'passphrase nz'],
  sensitive: true,
  inputs: {
    password: { type: 'text', masked: true, label: 'Password to test', default: 'tui-on-the-back-fence', help: 'Checked in your browser only. To be safest, test one like yours, not the real thing.' },
  },
  how: [
    'This page works out the answer in your browser. Your password is not sent to us or stored.',
    'Strength is measured in bits: the number of characters x log2 of the kinds of characters used (26 lower case, 26 upper case, 10 digits, 33 symbols). Common words count as one character each, even with swaps such as @ for a. Repeats and runs such as aaa or 123 do not count.',
    'Crack times are the average for a guess-every-combination attack at 10 billion guesses a second on a stolen, badly protected password file, and at 100 a second on a website that does not lock you out. Attackers also try leaked passwords and likely phrases first, so real passwords can fall much sooner. Treat the time as a best case.',
    'A good habit is a different long passphrase of four or more random words for each account, a password manager to remember them, and two-factor login.',
  ],
  run({ password }) {
    const chars = [...password.toLowerCase()];
    let plain = chars.map((c) => SWAPS[c] ?? c).join('');
    let words = 0;
    for (const w of COMMON) {
      const pieces = plain.split(w);
      words += pieces.length - 1;
      plain = pieces.join('\u0000'.repeat(w.length));
    }
    const left = [...plain].map((c, i) => (c === '\u0000' ? '' : chars[i]));
    // A character is a run when it continues the step (0, 1 or -1) of the two before it.
    const step = (i: number) => left[i].charCodeAt(0) - left[i - 1].charCodeAt(0);
    const runs = left.filter((_, i) => i > 1 && Math.abs(step(i)) <= 1 && step(i) === step(i - 1)).length;
    const length = chars.length;
    const pool = POOLS.reduce((sum, [re, n]) => sum + (re.test(password) ? n : 0), 0);
    const bits = (left.filter(Boolean).length + words - runs) * Math.log2(pool);
    const guesses = 2 ** (bits - 1);
    const tips = [
      length < 15 && 'Make it longer: 15 characters or more, or four random words.',
      words > 0 && 'It contains a very common password or word.',
      runs > 0 && 'It has repeats or runs such as aaa or 123, which add little.',
    ].filter((t): t is string => t !== false);
    return {
      results: [
        { label: 'Strength', value: bits < 40 ? 'Weak' : bits < 60 ? 'Fair' : bits < 80 ? 'Strong' : 'Very strong' },
        { label: 'Time to crack a stolen file', value: duration(guesses / 1e10) },
        { label: 'Time to guess on a website', value: duration(guesses / 100) },
        { label: 'Entropy, at best', value: `${num(bits, 0)} bits` },
        { label: 'Characters', value: num(length) },
      ],
      notes: tips.length > 0 ? tips : ['Good length and variety. Only use it for one account.'],
    };
  },
});
