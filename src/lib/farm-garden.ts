/** Area units in square metres. An acre is 4,046.8564224 m2 exactly. */
export const AREA = {
  ha: { name: 'Hectares', m2: 10_000 },
  acre: { name: 'Acres', m2: 4046.8564224 },
  m2: { name: 'Square metres', m2: 1 },
  quarter: { name: 'Quarter-acre sections', m2: 1011.7141056 },
  perch: { name: 'Perches', m2: 25.29285264 },
  sqft: { name: 'Square feet', m2: 0.09290304 },
} as const;
export const AREA_OPTIONS = { ha: 'Hectares', acre: 'Acres', m2: 'Square metres' } as const;
/** Whole units needed to cover an amount, ignoring binary float noise. */
export const ceil = (n: number) => Math.ceil(n - 1e-9);
export const floor = (n: number) => Math.floor(n + 1e-9);
