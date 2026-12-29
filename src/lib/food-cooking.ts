import { num } from './format';

/** Metric kitchen measures, in ml. NZ and UK use a 15 ml tablespoon; Australia uses 20 ml. */
export const CUP_ML = 250;
export const TBSP_ML = 15;
export const TSP_ML = 5;

/** Typical grams in a level 250 ml cup, spooned not packed unless it says so. */
export const INGREDIENTS = {
  flour: ['Plain or self-raising flour', 125], wholemeal: ['Wholemeal flour', 135], sugar: ['White sugar', 220],
  caster: ['Caster sugar', 220], brown: ['Brown sugar, packed', 200], icing: ['Icing sugar', 125],
  butter: ['Butter', 230], cocoa: ['Cocoa', 100], cornflour: ['Cornflour', 125], oats: ['Rolled oats', 100],
  coconut: ['Desiccated coconut', 80], rice: ['Rice, uncooked', 200], honey: ['Honey or golden syrup', 350],
  milk: ['Milk', 255], oil: ['Oil', 230], water: ['Water', 250], raisins: ['Raisins or sultanas', 160],
  chocolate: ['Chocolate chips', 175], almonds: ['Ground almonds', 100], cheese: ['Grated cheese, loose', 100],
} as const satisfies Record<string, readonly [string, number]>;
export type Ingredient = keyof typeof INGREDIENTS;
export const INGREDIENT_NAMES = Object.fromEntries(
  Object.entries(INGREDIENTS).map(([k, [name]]) => [k, name]),
) as Record<Ingredient, string>;

const EIGHTHS = ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'];
/** 1.27 -> "1 1/4": the nearest quarter, or nearest 1/parts for finer measures. */
export function quarters(n: number, parts: 4 | 8 = 4): string {
  const q = Math.round(n * parts);
  const whole = Math.floor(q / parts);
  const part = EIGHTHS[(q % parts) * (8 / parts)];
  return part === '' ? num(whole) : whole === 0 ? part : `${num(whole)} ${part}`;
}
/** Teaspoons to the nearest quarter, or eighth. Never "0 tsp". */
export const teaspoons = (n: number, parts: 4 | 8 = 4) => (n * parts < 0.5 ? 'A pinch' : `${quarters(n, parts)} tsp`);
/** Weight for shopping lists: "850 g" or "1.25 kg". */
export const weight = (g: number) => (g < 1000 ? `${num(g, 0)} g` : `${num(g / 1000)} kg`);
/** Celsius to Fahrenheit. */
export const toF = (c: number) => (c * 9) / 5 + 32;
