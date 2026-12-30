/**
 * Which input the worked examples table varies, for tools where the first number is not the interesting one,
 * and which values to show. `false` leaves the table out, because one input on its own tells people little.
 */
export const EXAMPLES: Record<string, { field: string; values?: (string | number)[] } | false> = {
  'appliance-running-cost': { field: 'hours', values: [1, 2, 3, 5, 8] },
  'benefit-abatement': { field: 'hours', values: [5, 10, 15, 20, 30] },
  'bmi-calculator': { field: 'weight' },
  'body-fat': { field: 'waist' },
  'following-distance': { field: 'speed', values: [50, 60, 80, 100, 110] },
  'hunting-meat-yield': { field: 'animal' },
  'independent-earner-credit': { field: 'income', values: [30_000, 50_000, 60_000, 68_000, 75_000] },
  'living-wage-gap': { field: 'rate', values: [24, 25.5, 27, 28.5, 29.9] },
  'mortgage-low-equity-margin': { field: 'loan', values: [600_000, 637_500, 675_000, 712_500] },
  'rent-increase-impact': { field: 'after', values: [610, 620, 630, 650, 680] },
  'roast-chicken': { field: 'size', values: [12, 14, 16, 18, 20] },
  'speeding-fine': { field: 'speed', values: [55, 62, 67, 72, 78, 85] },
  'stopping-distance': { field: 'speed', values: [30, 50, 60, 80, 100, 110] },
  'uv-by-month': { field: 'month', values: ['m1', 'm3', 'm5', 'm7', 'm9', 'm11'] },
  'airport-arrival': false, 'breath-alcohol-limits': false, 'clothing-size': false, 'co-buying-split': false,
  'compost-ratio': false, 'cost-of-raising-child': false, 'debt-consolidation': false, 'driving-breaks': false,
  'emergency-fund': false, 'family-tree-relationship': false, 'fat-loss-timeline': false, 'final-pay': false,
  'first-home-buying-costs': false, 'fuel-economy': false, 'funeral-cost': false, 'household-budget-planner': false,
  'landlord-compliance-cost': false, 'mortgage-fixed-split': false, 'natural-hazards-levy': false, 'net-worth': false,
  'pack-weight': false, 'renovation-value-add': false, 'sleep-calculator': false, 'snow-level': false,
  'sourdough-hydration': false, 'student-allowance-living-costs': false, 'tide-rule-of-twelfths': false,
  'trip-carbon': false, 'tyre-size': false,
};
