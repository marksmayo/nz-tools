import { ToolError } from './types';

/** Date-only maths on ISO yyyy-mm-dd strings, in UTC so daylight saving never shifts a day. */
const DAY = 86_400_000;
const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
/** Years outside 0001-9999 do not fit yyyy-mm-dd, and used to come back cut in half. */
const toIso = (t: number) => {
  if (!(t >= -62_135_596_800_000 && t < 253_402_300_800_000)) throw new ToolError('That works out to a date we cannot show. Try smaller numbers or a nearer date.');
  return new Date(t).toISOString().slice(0, 10);
};

export const isIsoDate = (s: string) =>
  /^\d{4}-\d\d-\d\d$/.test(s) && s >= '0001' && !Number.isNaN(ms(s)) && toIso(ms(s)) === s;
/** Today's date in New Zealand. */
export const today = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(now);
/** setUTCFullYear, because Date.UTC reads years 0-99 as 1900-1999. */
export const ymd = (y: number, m: number, d: number) => toIso(new Date(0).setUTCFullYear(y, m - 1, d));
export const year = (iso: string) => Number(iso.slice(0, 4));
export const month = (iso: string) => Number(iso.slice(5, 7));
export const day = (iso: string) => Number(iso.slice(8, 10));
export const addDays = (iso: string, n: number) => toIso(ms(iso) + n * DAY);
/** Whole days from a to b. */
export const diffDays = (a: string, b: string) => Math.round((ms(b) - ms(a)) / DAY);
export const daysInMonth = (y: number, m: number) => day(ymd(y, m + 1, 0));
/** Adds calendar months, clamping to the end of the month (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(iso: string, n: number): string {
  const first = ymd(year(iso), month(iso) + n, 1);
  return addDays(first, Math.min(day(iso), daysInMonth(year(first), month(first))) - 1);
}
/** 0 = Sunday ... 6 = Saturday. */
export const weekday = (iso: string) => new Date(ms(iso)).getUTCDay();
export const isWeekend = (iso: string) => weekday(iso) % 6 === 0;
/** "Friday, 25 June 2027" */
export const longDate = (iso: string) => `${WEEKDAYS[weekday(iso)]}, ${shortDate(iso)}`;
/** "25 June 2027" */
export const shortDate = (iso: string) => `${day(iso)} ${MONTHS[month(iso) - 1]} ${year(iso)}`;
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'];
/** Full years and leftover months and days between two dates, a <= b. */
export function age(a: string, b: string) {
  let months = (year(b) - year(a)) * 12 + month(b) - month(a);
  if (addMonths(a, months) > b) months--;
  return { years: Math.floor(months / 12), months: months % 12, days: diffDays(addMonths(a, months), b) };
}
/** nth (1-based) given weekday of a month. */
export const nthWeekday = (y: number, m: number, wd: number, n: number) => {
  const first = ymd(y, m, 1);
  return addDays(first, ((wd - weekday(first) + 7) % 7) + (n - 1) * 7);
};
export const nearestMonday = (iso: string) => {
  const back = (weekday(iso) + 6) % 7;
  return addDays(iso, back <= 3 ? -back : 7 - back);
};
/** Easter Sunday (anonymous Gregorian algorithm). */
export function easter(y: number): string {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return ymd(y, Math.floor(n / 31), (n % 31) + 1);
}
/** Dates set in Schedule 1 of Te Kāhui o Matariki Public Holiday Act 2022. */
export const MATARIKI: Readonly<Record<number, string>> = {
  2022: '2022-06-24', 2023: '2023-07-14', 2024: '2024-06-28', 2025: '2025-06-20', 2026: '2026-07-10',
  2027: '2027-06-25', 2028: '2028-07-14', 2029: '2029-07-06', 2030: '2030-06-21', 2031: '2031-07-11',
  2032: '2032-07-02', 2033: '2033-06-24', 2034: '2034-07-07', 2035: '2035-06-29',
};
/** Supported year range for public holiday tools. */
export const HOLIDAY_YEARS = { min: 2022, max: 2035 };

export const REGIONS = {
  auckland: 'Auckland', northland: 'Northland', wellington: 'Wellington', nelson: 'Nelson',
  taranaki: 'Taranaki', otago: 'Otago', southland: 'Southland', hawkesbay: "Hawke’s Bay",
  marlborough: 'Marlborough', southcanterbury: 'South Canterbury', canterbury: 'Canterbury (Christchurch)',
  westcoast: 'West Coast (Westland)', chathams: 'Chatham Islands',
} as const;
export type Region = keyof typeof REGIONS;

/** Observed regional anniversary day. Local practice can differ from this national list. */
export function anniversary(region: Region, y: number): string {
  const labour = nthWeekday(y, 10, 1, 4);
  switch (region) {
    case 'auckland': case 'northland': return nearestMonday(ymd(y, 1, 29));
    case 'wellington': return nearestMonday(ymd(y, 1, 22));
    case 'nelson': return nearestMonday(ymd(y, 2, 1));
    case 'taranaki': return nthWeekday(y, 3, 1, 2);
    case 'otago': {
      const d = nearestMonday(ymd(y, 3, 23));
      return d === addDays(easter(y), 1) ? addDays(d, 1) : d;
    }
    case 'southland': return addDays(easter(y), 2);
    case 'hawkesbay': return addDays(labour, -3);
    case 'marlborough': return addDays(labour, 7);
    // Moved in 2022, when the usual Monday became Queen Elizabeth II Memorial Day.
    case 'southcanterbury': return y === 2022 ? '2022-11-11' : nthWeekday(y, 9, 1, 4);
    case 'canterbury': return addDays(nthWeekday(y, 11, 2, 1), 10);
    case 'westcoast': return nearestMonday(ymd(y, 12, 1));
    default: return nearestMonday(ymd(y, 11, 30)); // Chatham Islands
  }
}
export interface Holiday { name: string; actual: string; observed: string }
/** Public holidays, Mondayised, in observed order. Matariki is left out of years where its date is not set. */
export function publicHolidays(y: number, region?: Region): Holiday[] {
  const pair = (d: string) => (isWeekend(d) ? addDays(d, 2) : d);
  const single = (d: string) => (weekday(d) === 6 ? addDays(d, 2) : weekday(d) === 0 ? addDays(d, 1) : d);
  const same = (d: string) => d;
  const add = (name: string, actual: string, rule = same): Holiday => ({ name, actual, observed: rule(actual) });
  const e = easter(y);
  const list = [
    add("New Year’s Day", ymd(y, 1, 1), pair),
    add("Day after New Year’s Day", ymd(y, 1, 2), pair),
    add('Waitangi Day', ymd(y, 2, 6), single),
    add('Good Friday', addDays(e, -2)),
    add('Easter Monday', addDays(e, 1)),
    add('ANZAC Day', ymd(y, 4, 25), single),
    add("King’s Birthday", nthWeekday(y, 6, 1, 1)),
    add('Labour Day', nthWeekday(y, 10, 1, 4)),
    add('Christmas Day', ymd(y, 12, 25), pair),
    add('Boxing Day', ymd(y, 12, 26), pair),
  ];
  if (y in MATARIKI) list.push(add('Matariki', MATARIKI[y]));
  if (y === 2022) list.push(add('Queen Elizabeth II Memorial Day', '2022-09-26'));
  if (region) list.push(add(`${REGIONS[region]} Anniversary Day`, anniversary(region, y)));
  return list.sort((a, b) => a.observed.localeCompare(b.observed));
}
/** NZ daylight saving: 2am last Sunday of September to 3am first Sunday of April. True on the start day, false on the end day. */
export const isDaylightSaving = (iso: string) => {
  const y = year(iso);
  return iso >= dstStart(y) || iso < dstEnd(y);
};
export const dstStart = (y: number) => addDays(ymd(y, 9, 30), -weekday(ymd(y, 9, 30)));
export const dstEnd = (y: number) => nthWeekday(y, 4, 0, 1);
/** "HH:MM" -> minutes after midnight. */
export const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));
/** Minutes after midnight -> "3:05 pm" (wraps at 24 h). */
export const clock = (mins: number) => {
  const t = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
/** Clock time for minutes after midnight on a starting day, naming the day when it changes. */
export function clockDay(mins: number): string {
  const d = Math.floor(Math.round(mins) / 1440);
  const day = d === 0 ? '' : d === 1 ? ' (next day)' : d === -1 ? ' (day before)' : ` (${Math.abs(d)} days ${d > 0 ? 'later' : 'before'})`;
  return clock(mins) + day;
}
