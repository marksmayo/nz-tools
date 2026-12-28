import { num } from './format';
import type { NumberField } from './types';

export const PETROL_PRICE = {
  type: 'number', label: 'Petrol price', default: 2.9, min: 0, max: 10, prefix: '$', suffix: 'a litre',
  help: 'Estimate to replace with the price at your pump.',
} as const satisfies NumberField;
export const DIESEL_PRICE = {
  type: 'number', label: 'Diesel price', default: 2.3, min: 0, max: 10, prefix: '$', suffix: 'a litre',
  help: 'Estimate to replace with the price at your pump.',
} as const satisfies NumberField;
export const HOME_POWER = {
  type: 'number', label: 'Home power price', default: 39.3, min: 0, max: 200, suffix: 'c/kWh',
  help: 'Estimate: the early 2026 average. Night rates are often much lower.',
} as const satisfies NumberField;
export const EV_USE = {
  type: 'number', label: 'EV energy use', default: 18, min: 5, max: 60, suffix: 'kWh/100 km',
  help: 'Measured at the wall. Most cars use 15 to 22.',
} as const satisfies NumberField;

/** Dollars for a distance at a use per 100 km and a price per litre or kWh. */
export const energyCost = (km: number, per100: number, price: number) => (km / 100) * per100 * price;
export const payback = (cost: number, perYear: number) =>
  perYear > 0 ? `${num(cost / perYear, 1)} years` : 'Never at these prices';
/** Metres travelled each second at a speed in km/h. */
export const metresPerSecond = (kmh: number) => kmh / 3.6;
