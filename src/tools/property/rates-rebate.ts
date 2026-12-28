import { money } from '../../lib/format';
import { dollars } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rates-rebate',
  category: 'property',
  title: 'Rates rebate estimator',
  summary: 'Estimate the government rates rebate for 2026/27 from your council rates, household income and dependants.',
  keywords: ['rates rebate nz', 'rates rebate calculator 2026', 'low income rates rebate', 'supergold rates rebate'],
  inputs: {
    rates: dollars('Council rates for the year', 3_600, { max: 100_000, help: 'Include regional council and water rates if they are billed separately.' }),
    income: dollars('Household income before tax', 38_000, { suffix: 'a year', help: 'Income of everyone in the household for the last tax year, except people paying you rent or board.' }),
    dependants: { type: 'number', label: 'Dependants', default: 0, min: 0, max: 20, integer: true },
    gold: { type: 'checkbox', label: 'I have a SuperGold Card', default: false },
    base: dollars('Rates you cover first', 160, { help: 'We could not check this against the official calculator. Change it if your council gives another figure.' }),
    allowance: dollars('Extra income allowed per dependant', 500, { help: 'We could not check this for 2026/27 either.' }),
  },
  how: [
    'For the 2026/27 rating year (from 1 July 2026) the most you can get is $830. The income threshold is $33,210, or $46,400 with a SuperGold Card.',
    'The estimate takes two thirds of your rates above the first $160, then takes off $1 for every $8 of income above your threshold. The threshold goes up for each dependant. This part of the formula comes from secondary sources, so treat the result as a guide.',
    'You must have been the ratepayer and living in the home on 1 July 2026. Apply to your council by 30 June 2027. The council decides.',
  ],
  sources: ['rates-rebate-order', 'rates-rebate'],
  run({ rates, income, dependants, gold, base, allowance }) {
    const threshold = (gold ? 46_400 : 33_210) + dependants * allowance;
    const share = (Math.max(0, rates - base) * 2) / 3;
    const reduction = Math.max(0, income - threshold) / 8;
    const rebate = Math.min(830, Math.max(0, share - reduction));
    return {
      results: [
        { label: 'Estimated rebate', value: money(rebate) },
        { label: 'Rates left to pay', value: money(rates - rebate) },
        { label: 'Your income threshold', value: money(threshold, 0) },
        { label: 'Income where the rebate runs out', value: money(threshold + share * 8, 0) },
      ],
    };
  },
});
