import { money, pct } from '../../lib/format';
import { studentLoan } from '../../lib/tax';
import { loanField, settle, taxOnTop } from '../../lib/tax-pay';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'withholding-tax-schedular',
  category: 'tax-pay',
  title: 'Schedular payment (withholding tax) calculator',
  summary: 'Check whether your contractor withholding tax rate covers your real tax bill, and find the rate that would.',
  keywords: ['withholding tax calculator nz', 'schedular payments', 'contractor tax rate nz', 'ir330c rate'],
  inputs: {
    income: { type: 'number', label: 'Contract income before tax', default: 90_000, min: 1, max: 10_000_000, prefix: '$', suffix: 'a year', help: 'Leave out GST if you are registered.' },
    rate: { type: 'number', label: 'Withholding rate', default: 20, min: 0, max: 100, suffix: '%', help: 'The rate on your IR330C form. Standard rates depend on the type of work.' },
    expenses: { type: 'number', label: 'Business expenses', default: 5_000, min: 0, max: 10_000_000, prefix: '$', suffix: 'a year' },
    other: { type: 'number', label: 'Wages from a main job', default: 0, min: 0, max: 10_000_000, prefix: '$', suffix: 'a year', help: 'Already taxed through PAYE.' },
    loan: loanField,
  },
  how: [
    'Withholding tax is a flat share of each payment. Your real tax is worked out at the end of the year on income less expenses, on top of any wages, at the 2026/27 rates. A student loan adds 12% of net income over the repayment threshold.',
    'New Zealand tax residents can choose a rate, generally no lower than 10%. If you do not give your payer an IR330C form, 45% is taken from most payments.',
    'ACC levies are left out because ACC sends contractors a separate invoice. GST, provisional tax and non-resident contractors are also left out. An accountant can confirm which expenses count.',
  ],
  sources: ['ird-schedular', 'ird-tax-rates', 'ird-student-loan'],
  run({ income, rate, expenses, other, loan }) {
    const profit = income - expenses;
    if (profit < 0) throw new ToolError('Expenses are higher than income. Enter lower expenses, or ask an accountant about claiming a loss.');
    const withheld = (income * rate) / 100;
    const tax = taxOnTop(other, profit);
    const sl = loan ? studentLoan(other + profit) - studentLoan(other) : 0;
    return {
      results: [
        { label: 'End of year result', value: settle(tax + sl - withheld) },
        { label: 'Tax withheld in the year', value: money(withheld) },
        { label: 'Income tax due on contract income', value: money(tax) },
        { label: 'Student loan due on contract income', value: money(sl) },
        { label: 'Withholding rate that would match', value: pct(((tax + sl) / income) * 100, 1) },
        { label: 'Paid to you after withholding', value: money(income - withheld) },
      ],
    };
  },
});
