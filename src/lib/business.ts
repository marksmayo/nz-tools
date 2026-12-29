import { addDays, HOLIDAY_YEARS, isWeekend, publicHolidays, year } from './dates';
import { ToolError } from './types';

/** ACC average work levy ($0.69) plus Working Safer levy ($0.08) per $100, 2026/27. */
export const AVERAGE_WORK_LEVY = 0.77;
/** Income tax rates a business owner can pay, as select options. */
export const TAX_RATE = {
  '28.0': '28% (company)', '10.5': '10.5%', '17.5': '17.5%', '30.0': '30%', '33.0': '33%', '39.0': '39% (also trusts)',
} as const;

/** The date itself, or the next day that is not a weekend or national public holiday. */
export function nextWorkingDay(iso: string): string {
  const y = year(iso);
  if (y < HOLIDAY_YEARS.min || y > HOLIDAY_YEARS.max) {
    throw new ToolError(`Choose dates from ${HOLIDAY_YEARS.min} to ${HOLIDAY_YEARS.max}, the years with set holiday dates.`);
  }
  // The year is read again for each day, because a search that starts in late December can end in January.
  const off = (d: string) => isWeekend(d) || publicHolidays(year(d)).some((h) => h.observed === d);
  let d = iso;
  while (off(d)) d = addDays(d, 1);
  return d;
}
/**
 * Read "Name, number, number" lines. Commas inside a name are fine; the last `count` parts must be numbers.
 * A comma with no space before three digits is a thousands comma: "Deck timber, 10, 1,200".
 */
export function parseLines(text: string, count: number, example: string): { name: string; values: number[] }[] {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
    const parts = line.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').split(',').map((p) => p.trim());
    const values = parts.slice(-count).map((p) => Number(p.replace('$', '') || NaN));
    const name = parts.slice(0, -count).join(', ');
    if (!name || values.some((v) => !(v >= 0 && v < 1e9))) {
      throw new ToolError(`Could not read "${line}". Put a space after each comma, like: ${example}`);
    }
    return { name, values };
  });
}
