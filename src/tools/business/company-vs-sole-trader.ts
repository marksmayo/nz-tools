import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import { incomeTax } from '../../lib/tax';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'company-vs-sole-trader',
  category: 'business',
  title: 'Company vs sole trader tax',
  summary: 'Compare tax as a sole trader with a company paying you a salary, and see what changes if profit stays in or is paid out.',
  keywords: ['company vs sole trader nz', 'should I set up a company', 'company tax rate 28%', 'shareholder salary dividend tax'],
  inputs: {
    profit: { type: 'number', label: 'Profit before paying yourself', default: 150_000, min: 1, max: 100_000_000, prefix: '$' },
    salary: { type: 'number', label: 'Salary the company pays you', default: 80_000, min: 0, max: 100_000_000, prefix: '$' },
    costs: { type: 'number', label: 'Extra yearly cost of a company', default: 1_500, min: 0, max: 1_000_000, prefix: '$', help: 'Accounting and filing fees. An estimate to replace.' },
    rest: { type: 'select', label: 'Company profit after tax', options: { keep: 'Stays in the company', dividend: 'Is paid to me as a dividend' }, default: 'keep' },
  },
  how: [
    'As a sole trader the whole profit is taxed at personal rates (10.5% to 39%). A company pays 28% on what is left after your salary and its costs, and you pay personal tax on the salary.',
    'A dividend is taxed at your personal rates, with credit for the 28% the company has paid. Credits left over come off the tax on your salary. Any beyond your total personal tax are not refunded, but carry forward to later years.',
    'Uses 2026/27 rates and assumes no other income. ACC levies are left out. The salary must be fair for the work: rules on personal services income and company money used privately can undo the saving. See an accountant before you change structure.',
  ],
  sources: ['ird-tax-rates', 'ird-business'],
  run({ profit, salary, costs, rest }) {
    const taxable = profit - salary - costs;
    if (taxable < 0) throw new ToolError('Salary and company costs are more than the profit. Lower the salary.');
    const sole = incomeTax(profit);
    const company = taxable * RATES.companyTax;
    const onSalary = incomeTax(salary);
    // The dividend is grossed up to the pre-tax profit, with the company tax attached as credits.
    // Left-over credits cut the tax on the salary, so this can be negative, but they are never refunded.
    const onDividend = rest === 'dividend' ? Math.max(incomeTax(salary + taxable), company) - onSalary - company : 0;
    const total = company + onSalary + onDividend;
    const gain = sole - total - costs;
    const kept = rest === 'keep' ? taxable - company : 0;
    return {
      results: [
        { label: 'Company compared with sole trader', value: `${money(Math.abs(gain), 0)} ${gain < 0 ? 'worse' : 'better'} off` },
        { label: 'Tax as a sole trader', value: money(sole, 0) },
        { label: 'Total tax with a company', value: money(total, 0) },
        { label: 'In your pocket as a sole trader', value: money(profit - sole, 0) },
        { label: 'In your pocket with a company', value: money(profit - costs - total - kept, 0) },
        { label: 'Left in the company', value: money(kept, 0) },
      ],
      tables: [{ caption: 'Tax with a company', head: ['Part', 'Tax'], rows: [['Company tax at 28%', money(company, 0)], ['Personal tax on salary', money(onSalary, 0)], [onDividend < 0 ? 'Dividend credits used against salary tax' : 'Extra tax on the dividend', money(onDividend, 0)]] }],
      notes: kept > 0 ? ['Money left in the company is still taxed at your personal rates when you take it out later.'] : [],
    };
  },
});
