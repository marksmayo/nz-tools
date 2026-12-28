import { digits, weighted } from '../../lib/learning-everyday';
import { defineTool, ToolError } from '../../lib/types';

/** 16 weights: 4 for the branch, 8 for the account (with leading 0) and 4 for the suffix. */
const RULES = {
  A: { w: [6, 3, 7, 9, 0, 0, 10, 5, 8, 4, 2, 1, 0, 0, 0, 0], mod: 11, fold: false },
  B: { w: [0, 0, 0, 0, 0, 0, 10, 5, 8, 4, 2, 1, 0, 0, 0, 0], mod: 11, fold: false },
  D: { w: [0, 0, 0, 0, 0, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0], mod: 11, fold: false },
  E: { w: [0, 0, 0, 0, 0, 0, 0, 0, 5, 4, 3, 2, 0, 0, 0, 1], mod: 11, fold: true },
  F: { w: [0, 0, 0, 0, 0, 1, 7, 3, 1, 7, 3, 1, 0, 0, 0, 0], mod: 10, fold: false },
  G: { w: [0, 0, 0, 0, 0, 1, 3, 7, 1, 3, 7, 1, 0, 3, 7, 1], mod: 10, fold: true },
} as const;
const SPECIAL: Record<string, keyof typeof RULES> = { '08': 'D', '09': 'E', 25: 'F', 26: 'G', 28: 'G', 29: 'G', 33: 'F' };
const STANDARD = ['01', '02', '03', '06', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '27', '30', '35', '38'];
const BANKS: Record<string, string> = {
  '01': 'ANZ', '02': 'BNZ', '03': 'Westpac', '06': 'ANZ (formerly National Bank)', '11': 'ANZ (formerly PostBank)', '12': 'ASB',
  '13': 'Westpac (formerly Trust Bank)', '14': 'Westpac (formerly Trust Bank)', '15': 'TSB', '30': 'HSBC', '31': 'Citibank', '38': 'Kiwibank',
};
/** 72 -> 9: add the digits until one is left. */
const fold = (n: number): number => (n > 9 ? fold(Math.floor(n / 10) + (n % 10)) : n);

function split(text: string): [string, string, string, string] {
  const parts = text.trim().split(/[\s-]+/);
  const n = parts.join('');
  const groups = parts.length === 4 ? parts : [n.slice(0, 2), n.slice(2, 6), n.slice(6, 13), n.slice(13)];
  const [bank, branch, account, suffix] = groups;
  if (!/^\d+$/.test(n) || bank.length !== 2 || branch.length > 4 || account.length > 7 || suffix.length < 2 || suffix.length > 4) {
    throw new ToolError('Enter 15 or 16 digits: bank (2), branch (4), account (7) and suffix (2 or 3), such as 01-0902-0068389-00.');
  }
  return [bank, branch.padStart(4, '0'), account.padStart(7, '0'), suffix];
}

export default defineTool({
  slug: 'nz-bank-account-check',
  category: 'learning-everyday',
  title: 'NZ bank account number checker',
  summary: 'Check a New Zealand bank account number for typing mistakes, see which bank it is and get it in the standard format.',
  keywords: ['nz bank account number format', 'check bank account number nz', 'which bank is 38 9', 'bank account suffix'],
  sensitive: true,
  inputs: {
    account: { type: 'text', label: 'Bank account number', default: '01-0902-0068389-00', help: 'Runs in your browser only. The example is a published test number.' },
  },
  how: [
    'A New Zealand account number is a 2 digit bank, 4 digit branch, 7 digit account and a 2 or 3 digit suffix. Most have a built-in check: each digit is multiplied by a weight, and the total must divide evenly by 11 (or 10 for a few older banks). The weights depend on the bank code and, for most banks, on whether the account number is 990000 or higher.',
    'The weights are those in the published check digit routines used by common validation software. Some newer bank codes have no published routine here, so only their format is checked. Branch numbers are not looked up.',
    'A pass does not prove the account exists, is open, or belongs to the person you mean to pay. Use the name check in your banking app (Confirmation of Payee) and call the person on a number you already trust before paying a new account.',
  ],
  run({ account }) {
    const [bank, branch, base, suffix] = split(account);
    const rule = SPECIAL[bank] ?? (STANDARD.includes(bank) ? (Number(base) < 990_000 ? 'A' : 'B') : undefined);
    let result = 'Format is fine, but there is no check digit rule for this bank code';
    if (rule) {
      const { w, mod, fold: folds } = RULES[rule];
      const all = digits(branch + base.padStart(8, '0') + suffix.padStart(4, '0'));
      const sum = folds ? w.reduce<number>((t, x, i) => t + fold(x * all[i]), 0) : weighted(all, w);
      result = sum % mod === 0 ? 'Passes: well formed' : 'Fails: check for a typing mistake';
    }
    return {
      results: [
        { label: 'Result', value: result },
        { label: 'Standard format', value: `${bank}-${branch}-${base}-${suffix}` },
        { label: 'Bank', value: BANKS[bank] ?? 'Not in our list' },
        { label: 'With a 3 digit suffix', value: `${bank}-${branch}-${base}-${suffix.replace(/^0(?=\d{3}$)/, '').padStart(3, '0')}` },
      ],
      notes: ['Bank names go by the code. Some codes have moved between banks after mergers.'],
    };
  },
});
