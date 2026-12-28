/** Moon maths for the outdoors tools. Main terms only: phase times are good to about a quarter of an hour. */
import { clock, isDaylightSaving, shortDate, today } from './dates';

const DAY = 86_400_000;
const J2000 = Date.UTC(2000, 0, 1, 12);
const sin = (d: number) => Math.sin((d * Math.PI) / 180);
const wrap = (d: number) => ((d % 360) + 360) % 360;

/** Angle of the Moon ahead of the Sun, 0 to 360 degrees. 0 is new, 180 is full. Main terms from Meeus, chapters 25 and 47. */
export function elongation(t: number): number {
  const d = (t - J2000) / DAY;
  const D = 297.8502 + 12.19074912 * d;
  const M = 357.5291 + 0.98560028 * d;
  const m = 134.9634 + 13.06499295 * d;
  const F = 93.2721 + 13.22935024 * d;
  return wrap(D + 6.289 * sin(m) + 1.274 * sin(2 * D - m) + 0.658 * sin(2 * D) + 0.214 * sin(2 * m)
    - 2.1 * sin(M) - 0.02 * sin(2 * M) - 0.114 * sin(2 * F) + 0.059 * sin(2 * D - 2 * m)
    + 0.057 * sin(2 * D - M - m) + 0.053 * sin(2 * D + m) + 0.046 * sin(2 * D - M)
    + 0.041 * sin(m - M) - 0.035 * sin(D) - 0.03 * sin(M + m));
}
/** Share of the disc that is lit, 0 to 1. */
export const illumination = (t: number) => (1 - Math.cos((elongation(t) * Math.PI) / 180)) / 2;
/** Next time (ms) after t that the elongation reaches `angle`. */
export function nextPhase(t: number, angle: number): number {
  let x = t + (wrap(angle - elongation(t)) / 12.19) * DAY;
  for (let i = 0; i < 6; i++) x += ((wrap(angle - elongation(x) + 180) - 180) / 12.19) * DAY;
  return x;
}
/** Milliseconds for a NZ clock hour on a date. */
export const nzTime = (iso: string, hour: number) =>
  Date.parse(`${iso}T00:00:00Z`) + (hour - (isDaylightSaving(iso) ? 13 : 12)) * 3_600_000;
/** NZ calendar date of a moment. */
export const nzDate = (t: number) => today(new Date(t));
/** "24 December 2026, about 2 pm" (to the nearest hour) */
export const nzStamp = (t: number) => {
  const near = Math.round(t / 3_600_000) * 3_600_000;
  const iso = nzDate(near);
  return `${shortDate(iso)}, about ${clock((near - nzTime(iso, 0)) / 60_000).replace(':00', '')}`;
};
