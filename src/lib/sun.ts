import { diffDays, isDaylightSaving, ymd, year } from './dates';
import type { Point } from './geo';

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** Solar declination (degrees) and equation of time (minutes) at NZ midday, NOAA general equations. */
export function solar(iso: string) {
  const g = (2 * Math.PI / 365) * diffDays(ymd(year(iso), 1, 1), iso);
  const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
    - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = deg(0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g)
    + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g));
  return { decl, eot };
}
/**
 * Sun times in minutes after midnight, NZ clock time (daylight saving included). Good to a few minutes.
 * zenith 90.833 = sunrise/sunset, 96 = civil twilight. Valid for mainland NZ latitudes.
 */
export function sunTimes(iso: string, p: Point, zenith = 90.833) {
  const { decl, eot } = solar(iso);
  const ha = deg(Math.acos(Math.cos(rad(zenith)) / (Math.cos(rad(p.lat)) * Math.cos(rad(decl)))
    - Math.tan(rad(p.lat)) * Math.tan(rad(decl))));
  const noon = 720 - 4 * p.lon - eot + (isDaylightSaving(iso) ? 780 : 720);
  return { rise: noon - 4 * ha, noon, set: noon + 4 * ha, dayLength: 8 * ha };
}
/** Sun's height above the horizon at solar noon, in degrees. */
export const noonElevation = (iso: string, lat: number) => 90 - Math.abs(lat - solar(iso).decl);
