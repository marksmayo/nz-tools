import { money } from '../../lib/format';
import { dollars, RWT } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

const { '45.0': _none, ...TAX } = RWT;

export default defineTool({
  slug: 'fif-tax',
  category: 'saving-investing',
  title: 'Foreign investment fund (FIF) tax calculator',
  summary: 'Estimate tax on overseas shares using the fair dividend rate (5%) and comparative value methods, and check the $50,000 threshold.',
  keywords: ['fif tax calculator nz', 'fair dividend rate', 'tax on us shares nz', 'foreign investment fund $50,000'],
  inputs: {
    cost: dollars('Highest total cost of your overseas shares during the year', 80_000, { help: 'What you paid in NZ dollars, not what they are worth. Leave out exempt ASX-listed Australian shares, PIEs and KiwiSaver.' }),
    threshold: {
      type: 'select', label: 'Threshold', default: 'current',
      options: { current: '$50,000 (long-standing rule)', proposed: '$100,000 (in the September 2026 tax bill)' },
      help: 'Check with Inland Revenue whether the bill has passed and which tax year it covers.',
    },
    opening: dollars('Market value on 1 April', 90_000),
    closing: dollars('Market value on 31 March', 99_000),
    bought: dollars('Bought during the year', 0),
    sold: dollars('Sold during the year', 0),
    dividends: dollars('Dividends before tax', 1200),
    quick: dollars('Quick sale income', 0, { help: 'Only if you bought and sold the same shares within the year. Leave at 0 otherwise.' }),
    foreignTax: dollars('Foreign tax already taken off dividends', 180),
    rate: { type: 'select', label: 'Your income tax rate', options: TAX, default: '33.0' },
  },
  how: [
    'If your overseas shares never cost more than the threshold in total, an individual normally pays tax only on the dividends.',
    'Above it, the fair dividend rate (FDR) method taxes 5% of the market value on 1 April plus any quick sale income. The comparative value (CV) method taxes the actual gain: closing value plus sales and dividends, less opening value and purchases, but not below zero.',
    'Individuals can use whichever method gives less income, as long as they use the same one for all their FIF shares that year. Dividends are not taxed again on top.',
    'Foreign tax is credited up to the New Zealand tax on the same income. All amounts are in NZ dollars.',
    'This is an estimate, not tax advice. It leaves out companies and trusts, stakes of 10% or more, returning and new migrants, and other methods. See an accountant or Inland Revenue.',
  ],
  sources: ['ird-fif', 'ird-tax-rates'],
  run({ cost, threshold, opening, closing, bought, sold, dividends, quick, foreignTax, rate }) {
    const fdr = opening * 0.05 + quick;
    const cv = Math.max(0, closing + sold + dividends - opening - bought);
    const exempt = cost <= { current: 50_000, proposed: 100_000 }[threshold];
    const income = exempt ? dividends : Math.min(fdr, cv);
    const tax = (income * Number(rate)) / 100;
    return {
      results: [
        { label: 'NZ tax to pay', value: money(Math.max(0, tax - foreignTax)) },
        { label: 'Taxable income', value: money(income) },
        { label: 'Method used', value: exempt ? 'Dividends only (under the threshold)' : fdr <= cv ? 'Fair dividend rate' : 'Comparative value' },
        { label: 'FDR income', value: money(fdr) },
        { label: 'CV income', value: money(cv) },
        { label: 'Foreign tax credit used', value: money(Math.min(tax, foreignTax)) },
      ],
    };
  },
});
