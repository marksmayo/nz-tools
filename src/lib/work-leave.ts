import { HOLIDAY_YEARS, isWeekend, publicHolidays, REGIONS, year, type Region } from './dates';
import { ToolError } from './types';

export const REGION_OPTIONS = { national: 'National holidays only', ...REGIONS } as const;
/** Public holidays a year when all of them fall on usual work days, including one anniversary day. */
export const HOLIDAYS_A_YEAR = 12;

/** Observed public holidays from the year of `from` to the year of `to`, as date -> name. */
export function holidayMap(from: string, to: string, region: keyof typeof REGION_OPTIONS): Map<string, string> {
  if (year(from) < HOLIDAY_YEARS.min || year(to) > HOLIDAY_YEARS.max) {
    throw new ToolError(`Choose dates from ${HOLIDAY_YEARS.min} to ${HOLIDAY_YEARS.max}, the years with set holiday dates.`);
  }
  const map = new Map<string, string>();
  for (let y = year(from); y <= year(to); y++) {
    for (const h of publicHolidays(y, region === 'national' ? undefined : region as Region)) map.set(h.observed, h.name);
  }
  return map;
}
/** Monday to Friday and not a public holiday. */
export const isWorkday = (iso: string, holidays: Map<string, string>) => !isWeekend(iso) && !holidays.has(iso);
