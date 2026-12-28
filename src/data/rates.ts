/**
 * Official New Zealand rates used across the site. Update here once a year.
 * Every group names the source that supports it (see sources.ts) and the date it applies from.
 */
const INF = Number.POSITIVE_INFINITY;
export const TAX_YEAR = '2026/27 (1 April 2026 to 31 March 2027)';
export const RATES = {
  /** source: ird-tax-rates */
  incomeTax: [
    { upTo: 15_600, rate: 0.105 }, { upTo: 53_500, rate: 0.175 }, { upTo: 78_100, rate: 0.3 },
    { upTo: 180_000, rate: 0.33 }, { upTo: INF, rate: 0.39 },
  ],
  companyTax: 0.28,
  trustTax: 0.39,
  gst: 0.15,
  gstRegistration: 60_000,
  /** source: ird-acc. 2027/28: 1.83%, maximum earnings 160,244 */
  acc: { earnersLevy: 0.0175, maxEarnings: 156_641, minSelfEmployed: 50_501 },
  /** source: ird-esct */
  esct: [
    { upTo: 18_720, rate: 0.105 }, { upTo: 64_200, rate: 0.175 }, { upTo: 93_720, rate: 0.3 },
    { upTo: 216_000, rate: 0.33 }, { upTo: INF, rate: 0.39 },
  ],
  /** source: ird-kiwisaver */
  kiwisaver: {
    minRate: 0.035, temporaryRate: 0.03, rateFrom2028: 0.04, govtRate: 0.25, govtMax: 260.72,
    contributionForMax: 1042.86, govtIncomeCap: 180_000,
  },
  /** source: ird-student-loan */
  studentLoan: { threshold: 24_128, rate: 0.12, overseasInterest: 0.056, lateInterest: 0.096 },
  /** source: employment-minimum-wage, from 1 April 2026 */
  minimumWage: { adult: 23.95, startingOut: 19.16, training: 19.16 },
  /** source: ird-wff */
  wff: {
    eldest: 7_921, subsequent: 6_454, inWorkWeekly: 147, inWorkExtraChildWeekly: 15,
    threshold: 44_900, abatement: 0.275, minimumFamilyNet: 36_604,
    bestStart: 4_041, bestStartThreshold: 79_000, bestStartAbatement: 0.21,
  },
  /** source: ird-familyboost, per quarter */
  familyBoost: { rate: 0.4, max: 1_560, threshold: 35_000, abatement: 0.07, incomeCap: 57_286 },
  /** source: employment-parental-leave, from 1 July 2026 */
  parentalLeave: { maxWeekly: 811.05, minSelfEmployed: 239.5, weeks: 26 },
  /** source: wi-super, fortnightly after tax on code M, from 1 April 2026 */
  nzSuper: { alone: 1110.3, sharing: 1024.9, coupleEach: 854.08 },
  /** source: nzta-ruc, per 1000 km */
  ruc: { light: 76, petrolPlugIn: 38 },
  /** source: ird-km, 2025/26 income year, per km. Tier 1 covers the first 14,000 km. */
  kmRates: {
    tierKm: 14_000,
    petrol: { tier1: 1.2, tier2: 0.37 }, diesel: { tier1: 1.3, tier2: 0.38 },
    hybrid: { tier1: 0.9, tier2: 0.24 }, electric: { tier1: 1.22, tier2: 0.23 },
  },
  /** source: rbnz-ocr, 9 December 2026 */
  ocr: 3.0,
  /** source: rbnz-lvr / rbnz-dti */
  lending: { ownerLvr: 0.8, investorLvr: 0.7, ownerDti: 6, investorDti: 7 },
} as const;
