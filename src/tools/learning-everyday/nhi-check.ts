import { weighted } from '../../lib/learning-everyday';
import { defineTool, ToolError } from '../../lib/types';

/** I and O are left out because they look like 1 and 0. A = 1 ... Z = 24. */
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const value = (c: string) => (/\d/.test(c) ? Number(c) : LETTERS.indexOf(c) + 1);
const L = `[${LETTERS}]`;
const OLD = new RegExp(`^${L}{3}\\d{4}$`);
const NEW = new RegExp(`^${L}{3}\\d{2}${L}{2}$`);

export default defineTool({
  slug: 'nhi-check',
  category: 'learning-everyday',
  title: 'NHI number checker',
  summary: 'Check that an NHI number is written correctly, in the older ABC1234 format or the newer ABC12DE format used from July 2026.',
  keywords: ['nhi number format', 'new nhi number format 2026', 'nhi number check', 'what is an nhi number'],
  sensitive: true,
  inputs: {
    nhi: { type: 'text', label: 'NHI number', default: 'ZZZ0016', help: 'Seven characters. The example is a test number, not a real person. Runs in your browser only.' },
  },
  how: [
    'Letters count as A = 1 to Z = 24, leaving out I and O. The first six characters are multiplied by 7, 6, 5, 4, 3, 2 and added up.',
    'In the older format (three letters, four numbers) the last digit is 11 less the remainder after dividing by 11, with 10 written as 0. In the newer format (three letters, two numbers, two letters) the last letter is 23 less the remainder after dividing by 23, turned back into a letter.',
    'Health New Zealand set 1 July 2026 as the start for the newer format. Both formats stay valid and nobody needs to change their number.',
    'A pass only means the number is well formed. It does not prove that it has been issued or whose it is. Your NHI number is on hospital letters, prescriptions and My Health Record, or your GP can tell you.',
  ],
  sources: ['nhi-format'],
  run({ nhi }) {
    const n = nhi.replace(/\s/g, '').toUpperCase();
    const isNew = NEW.test(n);
    if (!isNew && !OLD.test(n)) throw new ToolError('An NHI number looks like ABC1234 or ABC12DE, and never uses the letters I or O.');
    const sum = weighted([...n].map(value), [7, 6, 5, 4, 3, 2]);
    const mod = isNew ? 23 : 11;
    const left = mod - (sum % mod);
    const expected = isNew ? LETTERS[left - 1] : left === 11 ? 'None fits' : String(left % 10);
    return {
      results: [
        { label: 'Result', value: expected === n[6] ? 'Passes: well formed' : 'Fails: check for a typing mistake' },
        { label: 'Format', value: isNew ? 'Newer (ABC12DE)' : 'Older (ABC1234)' },
        { label: 'Last character should be', value: expected },
      ],
      notes: ['An NHI number is health information about a person. Only share it with health providers.'],
    };
  },
});
