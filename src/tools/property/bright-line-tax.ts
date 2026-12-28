import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { incomeTax } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'bright-line-tax',
  category: 'property',
  title: 'Bright-line tax estimate',
  summary: 'Estimate the income tax on a property profit caught by the bright-line test, based on your other income for the year.',
  keywords: ['bright line tax calculator', 'tax on house sale nz', 'capital gains tax property nz', 'bright line tax rate'],
  inputs: {
    sale: dollars('Sale price', 780_000, { min: 1 }),
    purchase: dollars('Purchase price', 690_000),
    buying: dollars('Buying costs', 3_000, { help: 'Legal fees, reports and valuation.' }),
    improvements: dollars('Improvements', 15_000, { help: 'Capital work such as a new kitchen. Leave out repairs you have already claimed.' }),
    selling: dollars('Selling costs', 24_000, { help: 'Commission, marketing and legal fees.' }),
    share: percent('Your share of the property', 100),
    income: dollars('Your other taxable income', 90_000, { suffix: 'a year' }),
  },
  how: [
    'Profit is the sale price less the purchase price and the costs of buying, improving and selling. Your share is added on top of your other income and taxed through the 2026/27 personal brackets, so part of it can fall in a higher bracket.',
    'Joint owners each pay tax on their own share. Run it once for each owner.',
    'Bright-line losses can generally only be used against other taxable property income, so a loss gives no refund here. Extra effects on Working for Families, student loans or provisional tax are not included, and trusts and companies pay different rates. Ask a tax adviser before you rely on this.',
  ],
  sources: ['ird-brightline', 'ird-tax-rates'],
  run({ sale, purchase, buying, improvements, selling, share, income }) {
    const profit = sale - purchase - buying - improvements - selling;
    const mine = (profit * share) / 100;
    const taxable = Math.max(0, mine);
    const tax = incomeTax(income + taxable) - incomeTax(income);
    return {
      results: [
        { label: 'Estimated tax', value: money(tax, 0) },
        { label: 'Your share of the profit', value: money(mine, 0) },
        { label: 'Left after tax', value: money(mine - tax, 0) },
        { label: 'Average tax rate on the profit', value: pct(taxable === 0 ? 0 : (tax / taxable) * 100, 1) },
        { label: 'Total profit', value: money(profit, 0) },
      ],
    };
  },
});
