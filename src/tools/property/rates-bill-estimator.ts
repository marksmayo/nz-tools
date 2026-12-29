import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

const cents = (label: string, value: number, help?: string) =>
  ({ type: 'number', label, default: value, min: 0, max: 10, prefix: '$', suffix: 'per $1 of value', help }) as const;

export default defineTool({
  slug: 'rates-bill-estimator',
  category: 'property',
  title: 'Council rates estimator',
  summary: 'Estimate a year of council rates from the capital value and the rate in the dollar, and what to set aside each week.',
  keywords: ['council rates calculator nz', 'rates bill estimate', 'capital value rates', 'how much are rates per week'],
  inputs: {
    value: dollars('Capital value (CV or RV)', 780_000, { min: 1, help: 'From your council’s property search. Some councils use land value, so enter that if yours does.' }),
    local: cents('City or district rate', 0.0032, 'An example to replace. Add up the rates in the dollar in your council’s rating information.'),
    regional: cents('Regional council rate', 0.0005, 'An example to replace.'),
    fixed: dollars('Fixed charges', 1_100, { suffix: 'a year', help: 'Uniform annual charge, rubbish, water and wastewater.' }),
    increase: percent('Increase to plan for next year', 8, { min: -50, help: 'Check your council’s annual plan.' }),
  },
  how: [
    'Most of a rates bill is your property’s value multiplied by a rate in the dollar. Fixed charges, the same for every property, go on top.',
    'A higher valuation does not by itself mean a higher bill. The council decides the total to collect, and your share rises only if your value grew faster than the average.',
  ],
  run({ value, local, regional, fixed, increase }) {
    const parts: [string, number][] = [['City or district', value * local], ['Regional', value * regional], ['Fixed charges', fixed]];
    const total = parts.reduce((t, [, v]) => t + v, 0);
    return {
      results: [
        { label: 'Rates for the year', value: money(total, 0) },
        { label: 'Set aside each week', value: money(total / 52) },
        { label: 'Each quarterly instalment', value: money(total / 4) },
        { label: 'Next year with the increase', value: money(total * (1 + increase / 100), 0) },
        { label: 'Share of the property value', value: pct((total / value) * 100) },
      ],
      tables: [{ caption: 'What makes up the bill', head: ['Part', 'Yearly'], rows: parts.map(([name, v]) => [name, money(v)]) }],
    };
  },
});
