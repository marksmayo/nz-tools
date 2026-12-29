/** Time zones. The browser's own data is used, so old dates get the daylight saving rules of their day. */
import { addDays } from './dates';

export const NZ = 'Pacific/Auckland';
/** Building a formatter is slow, and a year of sun times asks for hundreds, so keep one for each zone. */
const formats = new Map<string, Intl.DateTimeFormat>();
const formatFor = (zone: string) => {
  const made = formats.get(zone) ?? new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  });
  formats.set(zone, made);
  return made;
};
/** Local date and minutes after midnight in a time zone. */
export function zoneTime(zone: string, utc: number): { date: string; mins: number } {
  const text = formatFor(zone).formatToParts(new Date(utc));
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
  return local - zoneOffset(NZ, guess) * 60_000;
}
/** Minutes New Zealand is ahead of UTC at midday on a date: 780 in daylight saving, otherwise 720. */
export const nzOffset = (iso: string) => zoneOffset(NZ, nzToUtc(iso, 720));
/** Length of a night in minutes, from a clock time on a date to a clock time the next morning. */
export const nightLength = (iso: string, from: number, to: number) => to - from - (nzOffset(addDays(iso, 1)) - nzOffset(iso));
