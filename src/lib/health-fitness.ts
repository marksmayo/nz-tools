import { ToolError } from './types';

export const KJ_PER_KCAL = 4.184;
export const HEALTHLINE = 'For free health advice at any hour, call Healthline on 0800 611 116. In an emergency call 111.';
export const SEX = { female: 'Female', male: 'Male' } as const;
export const bmi = (kg: number, cm: number) => kg / (cm / 100) ** 2;
/** Mifflin-St Jeor resting energy in kJ a day. */
export const restingKj = (sex: keyof typeof SEX, age: number, cm: number, kg: number) =>
  (10 * kg + 6.25 * cm - 5 * age + (sex === 'male' ? 5 : -161)) * KJ_PER_KCAL;
/** "25:30" -> 1530 seconds, "1:45:00" -> 6300 seconds. */
export function parseTime(text: string): number {
  if (!/^\d{1,3}(:[0-5]\d){1,2}$/.test(text.trim())) {
    throw new ToolError('Enter times as minutes:seconds, such as 25:30, or hours:minutes:seconds, such as 1:45:00.');
  }
  const total = text.split(':').reduce((t, p) => t * 60 + Number(p), 0);
  if (total === 0) throw new ToolError('Enter a time longer than zero.');
  return total;
}
/** 1530 -> "25:30", 6300 -> "1:45:00". */
export function duration(seconds: number): string {
  const t = Math.round(seconds);
  const two = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(t / 3600);
  const m = Math.floor(t / 60) % 60;
  return h > 0 ? `${h}:${two(m)}:${two(t % 60)}` : `${m}:${two(t % 60)}`;
}
/** Catches "1:45" typed for an hour and three quarters. Nobody runs a kilometre in a minute. */
export function checkPace(secondsPerKm: number): void {
  if (secondsPerKm < 60 || secondsPerKm > 7200) {
    throw new ToolError('That pace is not one a person can run or walk. Check the distance and time. Write hours as 1:45:00, not 1:45.');
  }
}
export const RACES = {
  '1': '1 km', '3': '3 km', '5': '5 km (parkrun)', '10': '10 km', '21.0975': 'Half marathon', '42.195': 'Marathon',
} as const;
