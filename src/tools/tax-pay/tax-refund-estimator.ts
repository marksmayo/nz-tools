import { money } from '../../lib/format';
import { accLevy, incomeTax } from '../../lib/tax';
import { ietc, settle } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'tax-refund-estimator',
  category: 'tax-pay',
  title: 'Tax refund or bill estimator',
  summary: 'Compare the tax already taken from your pay and interest with the tax due for the year, to estimate a refund or bill.',
  keywords: ['tax refund calculator nz', 'ird tax refund estimate', 'end of year tax bill', 'am i due a tax refund'],
  inputs: {
    wages: { type: 'number', label: 'Wages and salary before tax', default: 62_000, min: 0, max: 10_000_000, prefix: '$', help: 'All jobs added together, 1 April to 31 March.' },
    paye: { type: 'number', label: 'PAYE taken from wages', default: 12_800, min: 0, max: 10_000_000, prefix: '$', help: 'PAYE on payslips and in myIR includes the ACC levy.' },
    other: { type: 'number', label: 'Other taxable income', default: 500, min: 0, max: 10_000_000, prefix: '$', help: 'Interest, dividends, rent profit or side work.' },
    otherTax: { type: 'number', label: 'Tax taken from other income', default: 87.5, min: 0, max: 10_000_000, prefix: '$' },
    credit: { type: 'checkbox', label: 'I qualify for the independent earner tax credit', default: false, help: 'For tax residents not getting Working for Families, a main benefit or NZ Super.' },
  },
  how: [
    'Tax due is the 2026/27 tax on your total income, less any independent earner tax credit. The ACC levy on your wages is separated out of the PAYE first, because it is not income tax.',
    'If more tax was taken than is due, you get a refund. If less was taken, you have a bill.',
    'Donation credits, Working for Families, student loans, losses and provisional tax are left out. Earlier years had different rates. Your assessment in myIR is the final word.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-ietc', 'budget-ietc'],
  run({ wages, paye, other, otherTax, credit }) {
    const total = wages + other;
    const levy = accLevy(wages);
    const taxCredit = credit ? ietc(total) : 0;
    const tax = incomeTax(total);
    const due = Math.max(0, tax - taxCredit);
    return {
      results: [
        { label: 'Estimated result', value: settle(due + levy - paye - otherTax) },
        { label: 'Total income', value: money(total) },
        { label: 'Income tax due', value: money(due) },
        { label: 'ACC levy due', value: money(levy) },
        { label: 'Tax and levy already paid', value: money(paye + otherTax) },
      ],
      tables: [{
        caption: 'How it adds up',
        head: ['Item', 'Amount'],
        rows: [
          ['Tax on total income', money(tax)],
          ['Independent earner tax credit', money(-taxCredit)],
          ['ACC levy on wages', money(levy)],
          ['PAYE already taken', money(-paye)],
          ['Tax taken from other income', money(-otherTax)],
        ],
      }],
    };
  },
});
