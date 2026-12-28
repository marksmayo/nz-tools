/** Round up, ignoring binary float noise such as 3.0000000000000004. */
export const up = (n: number) => Math.ceil(n - 1e-9);

/** Typical loose density in tonnes per cubic metre. Estimates: wet loads are heavier. */
export const DENSITY = {
  topsoil: 1.3, compost: 0.6, bark: 0.35, gravel: 1.7, sand: 1.6, scoria: 1, rubble: 1.5, green: 0.2, firewood: 0.45,
} as const;
export const MATERIALS = {
  topsoil: 'Topsoil (1.3 t a cubic metre)', compost: 'Compost (0.6 t)', bark: 'Bark or mulch (0.35 t)',
  gravel: 'Gravel or basecourse (1.7 t)', sand: 'Sand (1.6 t)', scoria: 'Scoria (1.0 t)',
  rubble: 'Broken concrete or brick (1.5 t)', green: 'Loose green waste (0.2 t)', firewood: 'Firewood, thrown (0.45 t)',
} as const;
