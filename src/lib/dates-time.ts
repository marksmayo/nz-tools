import { addDays, addMonths, diffDays, easter, HOLIDAY_YEARS, isWeekend, publicHolidays, REGIONS, year, type Holiday, type Region } from './dates';
import { ToolError } from './types';

export const REGION_OPTIONS = { none: 'National holidays only', ...REGIONS } as const;
export type RegionOption = keyof typeof REGION_OPTIONS;
/** Public holidays for a year, with the region's anniversary day when one is chosen. */
export function holidays(y: number, region: RegionOption): Holiday[] {
  if (y < HOLIDAY_YEARS.min || y > HOLIDAY_YEARS.max) {
    throw new ToolError(`Use dates from ${HOLIDAY_YEARS.min} to ${HOLIDAY_YEARS.max}. Matariki dates are only set in law to ${HOLIDAY_YEARS.max}.`);
  }
  return publicHolidays(y, region === 'none' ? undefined : region as Region);
}
/** Observed holiday dates from the year of a to the year of b. */
export function holidaySet(a: string, b: string, region: RegionOption): Set<string> {
  const out = new Set<string>();
  for (let y = year(a); y <= year(b); y++) holidays(y, region).forEach((h) => out.add(h.observed));
  return out;
}
/** Every date from a to b inclusive. */
export const dateRange = (a: string, b: string) =>
  Array.from({ length: Math.max(0, diffDays(a, b) + 1) }, (_, i) => addDays(a, i));

export interface SchoolTerm { year: number; term: number; from: string; start: string; end: string }
const t = (term: number, from: string, start: string, end: string): SchoolTerm =>
  ({ year: year(end), term, from, start, end });
/** State and integrated school terms. from is the earliest start and start is the latest; they differ in Term 1 only. */
export const SCHOOL_TERMS: readonly SchoolTerm[] = [
  t(1, '2027-01-28', '2027-02-03', '2027-04-09'), t(2, '2027-04-27', '2027-04-27', '2027-07-02'),
  t(3, '2027-07-19', '2027-07-19', '2027-09-24'), t(4, '2027-10-11', '2027-10-11', '2027-12-17'),
  t(1, '2028-01-31', '2028-02-08', '2028-04-13'), t(2, '2028-05-01', '2028-05-01', '2028-07-07'),
  t(3, '2028-07-24', '2028-07-24', '2028-09-29'), t(4, '2028-10-16', '2028-10-16', '2028-12-15'),
];
/** First term that has not finished on a date. */
export function termFor(date: string): SchoolTerm {
  const term = SCHOOL_TERMS.find((x) => date <= x.end);
  if (!term || date < '2026-12-22') throw new ToolError('Use a date from 22 December 2026 to 15 December 2028. Those are the term dates we hold.');
  return term;
}
/** Days school is open between two dates in one term. Schools also close on Easter Tuesday. */
export function schoolDays(a: string, b: string, region: RegionOption): number {
  const closed = holidaySet(a, b, region);
  return dateRange(a, b).filter((d) => !isWeekend(d) && !closed.has(d) && d !== addDays(easter(year(d)), 2)).length;
}

/** Local date and minutes after midnight in a time zone. */
export function zoneTime(zone: string, utc: number): { date: string; mins: number } {
  const text = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(new Date(utc));
  const p = Object.fromEntries(text.map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, mins: Number(p.hour) * 60 + Number(p.minute) };
}
/** Minutes a time zone is ahead of UTC at an instant that falls on a whole minute. */
export function zoneOffset(zone: string, utc: number): number {
  const { date, mins } = zoneTime(zone, utc);
  return (Date.parse(`${date}T00:00:00Z`) - utc) / 60_000 + mins;
}
/** Instant for a New Zealand clock time. In the repeated hour when daylight saving ends, uses the second (standard time). */
export function nzToUtc(date: string, mins: number): number {
  const local = Date.parse(`${date}T00:00:00Z`) + mins * 60_000;
  const guess = local - 720 * 60_000;
  return local - zoneOffset('Pacific/Auckland', guess) * 60_000;
}
/** The first yearly repeat of a date on or after another date. plus shifts it by months, clamping to the month end. */
export function nextYearly(from: string, on: string, plus = 0): string {
  const n = Math.max(0, year(on) - year(from) - 1);
  return [n, n + 1, n + 2].map((k) => addMonths(from, k * 12 + plus)).find((d) => d >= on)!;
}
