import { num } from './format';
import type { NumberField } from './types';

/** Shared input: what the visitor pays for power. */
export const POWER_PRICE = {
  type: 'number', label: 'Power price', default: 39.3, min: 0, max: 200, suffix: 'c/kWh',
  help: 'Estimate: the average was about 39.3c in early 2026, including daily charges. Use the unit rate on your bill, with GST.',
} as const satisfies NumberField;
export const PRICE_NOTE = 'Uses the power price you enter. Unit rates vary a lot by retailer, region and time of day.';

/** Dollars for kWh at a price in cents. */
export const dollars = (kwh: number, cents: number) => (kwh * cents) / 100;
/** kWh to heat water: 4.186 kJ per litre per degree, 3,600 kJ per kWh. */
export const waterKwh = (litres: number, degrees: number) => (litres * degrees * 4.186) / 3600;
/** kWh in a kilogram of LPG (about 49.7 MJ). */
export const LPG_KWH = 13.8;
export const payback = (cost: number, perYear: number) =>
  perYear > 0 ? `${num(cost / perYear, 1)} years` : 'Never at these prices';

/** Typical yearly kWh from 1 kW of well-placed solar panels. Planning estimates. */
export const SUN = {
  northland: 1400, auckland: 1380, waikato: 1370, bayofplenty: 1450, hawkesbay: 1430, wellington: 1330,
  nelson: 1470, canterbury: 1350, otago: 1250, southland: 1180,
} as const;
export const SUN_OPTIONS = {
  northland: 'Northland', auckland: 'Auckland', waikato: 'Waikato', bayofplenty: 'Bay of Plenty',
  hawkesbay: "Hawke's Bay", wellington: 'Wellington', nelson: 'Nelson and Marlborough', canterbury: 'Canterbury',
  otago: 'Otago', southland: 'Southland',
} as const;

/** Heat in a cubic metre of dry firewood, kWh (NZ Tree Grower, February 2019). */
export const WOOD = { manuka: 1860, gum: 1270, macrocarpa: 1150, pine: 1091 } as const;
export const WOOD_NAMES = { manuka: 'Mānuka', gum: 'Gum (eucalypt)', macrocarpa: 'Macrocarpa', pine: 'Pine' } as const;
