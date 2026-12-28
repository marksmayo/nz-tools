import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import { dollars, percent } from '../../lib/saving-investing';
import { incomeTax } from '../../lib/tax';
import { defineTool } from '../../lib/types';

const RWT_ON_DIVIDENDS = 0.33;

export default defineTool({
  slug: 'dividend-imputation',
  category: 'saving-investing',
  title: 'Imputation credit calculator',
  summary: 'Turn a New Zealand company dividend into its gross amount with imputation credits, and see if you owe tax or are due a refund.',
  keywords: ['imputation credits nz', 'gross dividend calculator', 'tax on dividends nz', 'dividend rwt'],
  inputs: {
    dividend: dollars('Dividend before RWT', 720, { min: 0.01, help: 'The cash dividend on your statement, before resident withholding tax comes off.' }),
    imputed: percent('How much is imputed', 100, { help: '100% means fully imputed, with the full company tax of 28% already paid.' }),
    income: dollars('Your other taxable income', 60_000, { suffix: 'a year' }),
  },
  how: [
    'A fully imputed dividend carries a credit of 28 cents for every 72 cents paid, because the company has already paid 28% tax. Gross dividend = cash dividend + imputation credit.',
    'The payer withholds RWT to bring total tax up to 33% of the gross dividend.',
    'The gross dividend is added on top of your other income and taxed at your 2026/27 rates. If that comes to less than the credits and RWT, the rest reduces your other tax or is refunded. Imputation credits beyond your whole tax bill carry forward to later years instead.',
    'This leaves out Working for Families, student loan and other effects of extra income. It is a guide, not tax advice.',
  ],
  sources: ['ird-imputation', 'ird-tax-rates'],
  run({ dividend, imputed, income }) {
    const credit = (dividend * RATES.companyTax * imputed) / 100 / (1 - RATES.companyTax);
    const gross = dividend + credit;
    const rwt = gross * RWT_ON_DIVIDENDS - credit;
    const total = incomeTax(income + gross);
    const tax = total - incomeTax(income);
    const carried = Math.max(0, credit - total);
    const owing = tax - credit - rwt + carried;
    return {
      results: [
        { label: 'End of year result', value: Math.abs(owing) < 0.005 ? 'Nothing more to pay' : owing > 0 ? `${money(owing)} to pay` : `${money(-owing)} back` },
        { label: 'Gross dividend', value: money(gross) },
        { label: 'Imputation credit', value: money(credit) },
        { label: 'RWT withheld', value: money(rwt) },
        { label: 'Cash you receive', value: money(dividend - rwt) },
        { label: 'Your tax on the gross dividend', value: money(tax) },
        { label: 'Credits carried forward', value: money(carried) },
      ],
    };
  },
});
