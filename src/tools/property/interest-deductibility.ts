import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { incomeTax } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'interest-deductibility',
  category: 'property',
  title: 'Rental interest deductibility calculator',
  summary: 'See how much tax you pay on a rental now that all the mortgage interest is deductible, and what the deduction saves.',
  keywords: ['interest deductibility nz', 'rental property tax calculator', 'mortgage interest tax deduction rental', 'rental loss ring fencing'],
  inputs: {
    rent: dollars('Rent received', 32_000, { suffix: 'a year' }),
    expenses: dollars('Other deductible costs', 9_500, { suffix: 'a year', help: 'Rates, insurance, repairs, management and accounting. Not principal repayments.' }),
    interest: dollars('Mortgage interest', 18_000, { suffix: 'a year' }),
    share: percent('Interest you can deduct', 100, { help: '100% since 1 April 2025. It was 80% from 1 April 2024 to 31 March 2025.' }),
    income: dollars('Your other taxable income', 95_000, { suffix: 'a year' }),
    losses: dollars('Rental losses brought forward', 0),
  },
  how: [
    'From 1 April 2025 you can deduct all the interest on money borrowed for a residential rental. The profit left is added to your other income and taxed through the 2026/27 personal brackets.',
    'Rental losses are ring-fenced. If costs are more than rent, the loss does not reduce tax on your wages. It carries forward to use against later rental income.',
    'Joint owners should enter only their own share of each figure. Trusts and companies pay different rates. Check your return with an accountant or Inland Revenue.',
  ],
  sources: ['ird-property-interest', 'ird-tax-rates'],
  run({ rent, expenses, interest, share, income, losses }) {
    const at = (percentage: number) => {
      const result = rent - expenses - (interest * percentage) / 100 - losses;
      const profit = Math.max(0, result);
      return { profit, loss: Math.max(0, -result), tax: incomeTax(income + profit) - incomeTax(income) };
    };
    const now = at(share);
    const none = at(0);
    return {
      results: [
        { label: 'Tax on the rental', value: money(now.tax) },
        { label: 'Tax saved by deducting interest', value: money(none.tax - now.tax) },
        { label: 'Taxable rental profit', value: money(now.profit, 0) },
        { label: 'Loss to carry forward', value: money(now.loss, 0) },
        { label: 'Cash left after interest, costs and tax', value: money(rent - expenses - interest - now.tax, 0) },
      ],
      tables: [{
        caption: 'Tax at different deduction levels', head: ['Interest deductible', 'Taxable profit', 'Tax'],
        rows: [0, 50, 80, 100].map((p) => [pct(p), money(at(p).profit, 0), money(at(p).tax)]),
      }],
    };
  },
});
