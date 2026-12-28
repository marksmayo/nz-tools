import { ToolError } from './types';

export const TIMES = { weekly: 52, fortnightly: 26, monthly: 12, quarterly: 4, yearly: 1 } as const;
export interface Line { name: string; amount: number; times: number }

/** Reads one "name, amount, how often" per line. How often is weekly, monthly and so on, or a number of times a year. */
export function parseLines(text: string): Line[] {
  return text.split('\n').map((l) => l.trim()).filter((l) => l !== '').map((line) => {
    const parts = line.split(',').map((p) => p.trim());
    const amount = Number(parts[1]?.replace('$', '') || NaN);
    const often = parts[2]?.toLowerCase() ?? '';
    const times = often in TIMES ? TIMES[often as keyof typeof TIMES] : Number(often);
    if (parts.length !== 3 || !(amount >= 0 && amount <= 1e7) || !(times > 0 && times <= 366)) {
      throw new ToolError(`Check this line: "${line}". Write a name, an amount and how often, such as: Rego, 110, yearly`);
    }
    return { name: parts[0], amount, times };
  });
}
export const LINE_HELP = 'One per line: name, amount, how often. Use weekly, fortnightly, monthly, quarterly, yearly or a number of times a year. No commas inside amounts.';
/** Names the cheaper of two costs, ignoring floating point noise. */
export const cheaper = (a: number, b: number, nameA: string, nameB: string) =>
  Math.abs(a - b) <= 1e-9 * Math.max(a, b) ? 'The same' : a < b ? nameA : nameB;
