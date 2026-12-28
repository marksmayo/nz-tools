import { RATES } from '../data/rates';

const w = RATES.wff;
const f = RATES.familyBoost;
/** Yearly Working for Families amounts for a full year. */
export function workingForFamilies(income: number, children: number, inWork: boolean) {
  const familyCredit = w.eldest + (children - 1) * w.subsequent;
  const inWorkCredit = inWork ? (w.inWorkWeekly + Math.max(0, children - 3) * w.inWorkExtraChildWeekly) * 52 : 0;
  const abatement = Math.max(0, income - w.threshold) * w.abatement;
  return { familyCredit, inWorkCredit, abatement, total: Math.max(0, familyCredit + inWorkCredit - abatement) };
}
/** FamilyBoost for one quarter from childcare fees after other subsidies and household income before tax in the quarter. */
export function familyBoost(fees: number, income: number) {
  const credit = Math.min(fees * f.rate, f.max);
  const reduction = Math.max(0, income - f.threshold) * f.abatement;
  return { credit, reduction, paid: income > f.incomeCap ? 0 : Math.max(0, credit - reduction) };
}
/** Best Start is paid until the child turns 3. */
export const bestStartYearly = (income: number) =>
  Math.max(0, w.bestStart - Math.max(0, income - w.bestStartThreshold) * w.bestStartAbatement);
export const sum = (list: readonly number[]) => list.reduce((t, n) => t + n, 0);
