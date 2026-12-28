import { familyBoost } from '../../lib/family-benefits';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'childcare-cost',
  category: 'family-benefits',
  title: 'Childcare cost after subsidies',
  summary: 'See the real weekly cost of daycare or kindy after 20 Hours ECE, the Childcare Subsidy and FamilyBoost.',
  keywords: ['childcare cost calculator nz', 'daycare cost nz', 'cost of daycare per week', '20 hours ece familyboost'],
  inputs: {
    hours: { type: 'number', label: 'Hours a week', default: 30, min: 1, max: 60, suffix: 'hours' },
    fee: { type: 'number', label: 'Hourly fee', default: 8.5, min: 0, max: 100, prefix: '$', help: 'Divide a daily fee by the hours in the day.' },
    free: { type: 'number', label: '20 Hours ECE hours used', default: 20, min: 0, max: 20, suffix: 'hours a week', help: 'For children aged 3, 4 and 5. Enter 0 if your child is under 3.' },
    extras: { type: 'number', label: 'Optional charges', default: 15, min: 0, max: 1000, prefix: '$', suffix: 'a week' },
    subsidy: { type: 'number', label: 'Childcare Subsidy from Work and Income', default: 0, min: 0, max: 5000, prefix: '$', suffix: 'a week', help: 'It cannot cover the same hours as 20 Hours ECE.' },
    income: { type: 'number', label: 'Household income before tax', default: 130_000, min: 0, max: 5_000_000, prefix: '$', suffix: 'a year' },
    weeks: { type: 'number', label: 'Weeks charged a year', default: 50, min: 1, max: 52 },
  },
  how: [
    'Hours over your free hours are charged at the hourly fee. The Childcare Subsidy comes off, then FamilyBoost refunds 40% of what is left, up to $1,560 a quarter and less if household income is over $35,000 a quarter.',
    'FamilyBoost is worked out on an even quarter of the year and refunded afterwards, so you pay the full bill first. We count optional charges as not covered by FamilyBoost: ask Inland Revenue about yours.',
  ],
  sources: ['ird-familyboost'],
  run({ hours, fee, free, extras, subsidy, income, weeks }) {
    const full = hours * fee;
    const covered = Math.min(free, hours) * fee;
    const fees = Math.max(0, full - covered - subsidy);
    const boost = (familyBoost((fees * weeks) / 4, income / 4).paid * 4) / weeks;
    const net = fees + extras - boost;
    return {
      results: [
        { label: 'Weekly cost after everything', value: money(net) },
        { label: 'You pay the centre each week', value: money(fees + extras) },
        { label: 'FamilyBoost back each week', value: money(boost) },
        { label: 'Cost a year', value: money(net * weeks, 0) },
        { label: 'Real cost per hour of care', value: money(net / hours) },
      ],
      tables: [{
        caption: 'From full fee to real cost', head: ['Step', 'A week'],
        rows: [['Full fee', money(full)], [`${num(Math.min(free, hours))} free hours`, money(-covered)], ['Childcare Subsidy used', money(-(full - covered - fees))],
          ['Optional charges', money(extras)], ['FamilyBoost', money(-boost)], ['Real cost', money(net)]],
      }],
    };
  },
});
