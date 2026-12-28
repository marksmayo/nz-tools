import { money } from '../../lib/format';
import { incomeTax } from '../../lib/tax';
import { settle, taxOnTop } from '../../lib/tax-pay';
import { defineTool, ToolError } from '../../lib/types';

const RWT = { '10.5': '10.5%', '17.5': '17.5%', '30.0': '30%', '33.0': '33%', '39.0': '39%', '45.0': '45% (no IRD number)' } as const;
/** Imputation credits cannot be more than company tax on the profit behind the dividend. */
const MAX_IMPUTATION = 28 / 72;

export default defineTool({
  slug: 'tax-on-interest-dividends',
  category: 'tax-pay',
  title: 'Tax on interest and dividends',
  summary: 'Check if the RWT taken from your interest and dividends covers the tax you owe, including imputation credits.',
  keywords: ['rwt calculator', 'tax on interest nz', 'dividend tax nz', 'imputation credits calculator'],
  inputs: {
    other: { type: 'number', label: 'Wages and other income', default: 85_000, min: 0, max: 10_000_000, prefix: '$', suffix: 'a year' },
    interest: { type: 'number', label: 'Interest before tax', default: 2_000, min: 0, max: 10_000_000, prefix: '$' },
    rwt: { type: 'select', label: 'RWT rate on interest', options: RWT, default: '30.0' },
    dividend: { type: 'number', label: 'Dividends before RWT', default: 1_440, min: 0, max: 10_000_000, prefix: '$', help: 'The cash dividend declared by New Zealand companies, without imputation credits.' },
    imputation: { type: 'number', label: 'Imputation credits', default: 560, min: 0, max: 10_000_000, prefix: '$' },
  },
  how: [
    'Interest and dividends are taxed on top of your other income at the 2026/27 rates. Imputation credits count as income, then come off the tax, because the company has already paid 28% on that profit.',
    'RWT on dividends is 33% of the dividend plus imputation credits, less the credits. RWT on interest is at the rate you gave your bank.',
    'Imputation credits you cannot use are not paid out. They carry forward to the next year. PIE funds, overseas shares and foreign investment fund income follow other rules and are left out.',
  ],
  sources: ['ird-rwt', 'ird-tax-rates'],
  run({ other, interest, rwt, dividend, imputation }) {
    if (imputation > dividend * MAX_IMPUTATION + 0.01) {
      throw new ToolError('Imputation credits are too high for that dividend. A fully imputed $72 dividend carries $28 of credits.');
    }
    const gross = dividend + imputation;
    const extra = interest + gross;
    const interestTax = (interest * Number(rwt)) / 100;
    const dividendTax = gross * 0.33 - imputation;
    const used = Math.min(imputation, incomeTax(other + extra));
    const due = taxOnTop(other, extra);
    return {
      results: [
        { label: 'End of year result', value: settle(due - used - interestTax - dividendTax) },
        { label: 'Tax due on this income', value: money(due) },
        { label: 'RWT on interest', value: money(interestTax) },
        { label: 'RWT on dividends', value: money(dividendTax) },
        { label: 'Imputation credits used', value: money(used) },
        { label: 'Imputation credits carried forward', value: money(imputation - used) },
        { label: 'Kept after all tax', value: money(interest + dividend - due + used) },
      ],
      notes: ['The result covers only this income, and assumes the right tax was taken from your wages.'],
    };
  },
});
