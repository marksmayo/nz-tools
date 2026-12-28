import { ToolError } from './types';

export interface Row { name: string; values: number[] }
/** Parse lines such as "Aroha, 12, 1" into a name and numbers. Every line needs a unique name and `count` numbers of 0 or more. */
export function parseRows(text: string, count: number, example: string): Row[] {
  const rows = text.split('\n').filter((l) => l.trim() !== '').map((line) => {
    const [name, ...rest] = line.split(',').map((p) => p.trim());
    const values = rest.map((p) => (p === '' ? NaN : Number(p)));
    if (name === '' || values.length !== count || !values.every((v) => v >= 0 && v < 1e6)) {
      throw new ToolError(`Write each line like "${example}". Check: ${line.trim()}`);
    }
    return { name, values };
  });
  if (new Set(rows.map((r) => r.name)).size !== rows.length) throw new ToolError('Give each line a different name.');
  return rows;
}
export const sum = (list: readonly number[]) => list.reduce((t, n) => t + n, 0);
/** Weeks in a 365 day year. */
export const WEEKS = 365 / 7;
/** Days of notice and bond limits under the Residential Tenancies Act 1986. */
export const TENANCY = {
  tenantNotice: 21, landlordNotice: 90, landlordShortNotice: 42, fixedTermOpens: 90, fixedTermCloses: 21,
  rentIncreaseNotice: 60, arrearsDays: 21, bondWeeks: 4, petBondWeeks: 2,
};
