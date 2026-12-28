import { digits, weighted } from '../../lib/learning-everyday';
import { defineTool, ToolError } from '../../lib/types';

const FIRST = [3, 2, 7, 6, 5, 4, 3, 2];
const SECOND = [7, 4, 3, 2, 5, 2, 7, 6];
/** 0 when the sum divides by 11, otherwise 11 less the remainder. 10 means "no single digit". */
const check = (base: number[], w: number[]) => (11 - (weighted(base, w) % 11)) % 11;

export default defineTool({
  slug: 'ird-number-check',
  category: 'learning-everyday',
  title: 'IRD number checker',
  summary: 'Check an IRD number for typing mistakes using its check digit. Everything runs in your browser and nothing is sent anywhere.',
  keywords: ['ird number check', 'is my ird number valid', 'ird number format', 'ird number check digit'],
  sensitive: true,
  inputs: {
    ird: { type: 'text', label: 'IRD number', default: '49-091-850', help: '8 or 9 digits. Dashes and spaces are fine. The example is a published test number.' },
  },
  how: [
    'The last digit of an IRD number is worked out from the others. Each of the first eight digits (with a 0 in front if the number has only eight digits) is multiplied by 3, 2, 7, 6, 5, 4, 3, 2. The total is divided by 11, and 11 less the remainder must equal the last digit. If that gives 10, the weights 7, 4, 3, 2, 5, 2, 7, 6 are used instead.',
    'Numbers must be above 10,000,000. Inland Revenue is raising the upper limit from 150,000,000 to 200,000,000, so this checker accepts the higher limit. Older systems may still refuse numbers above 150,000,000.',
    'A pass means the number is well formed. It does not prove that Inland Revenue has issued it or who it belongs to. If you have lost yours, look in myIR or on a letter or payslip.',
  ],
  sources: ['ird-number-range'],
  run({ ird }) {
    const n = ird.replace(/[\s.-]/g, '');
    if (!/^\d{8,9}$/.test(n)) throw new ToolError('An IRD number has 8 or 9 digits. Check for missing or extra digits.');
    const padded = n.padStart(9, '0');
    const d = digits(padded);
    let expected = check(d, FIRST);
    const second = expected === 10;
    if (second) expected = check(d, SECOND);
    const inRange = Number(n) > 10_000_000 && Number(n) <= 200_000_000;
    const ok = inRange && expected === d[8];
    return {
      results: [
        { label: 'Result', value: ok ? 'Passes: well formed' : inRange ? 'Fails: the check digit is wrong' : 'Fails: outside the range IRD uses' },
        { label: 'Formatted', value: `${Number(padded.slice(0, 3))}-${padded.slice(3, 6)}-${padded.slice(6)}` },
        { label: 'Last digit should be', value: expected === 10 ? 'None fits' : String(expected) },
        { label: 'Weights used', value: second ? 'Second set' : 'First set' },
      ],
      notes: ['Your IRD number is private. Only give it to people who need it, such as your employer, bank or KiwiSaver provider.'],
    };
  },
});
