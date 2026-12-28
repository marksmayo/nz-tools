import { RATES } from '../../data/rates';
import { AVERAGE_WORK_LEVY } from '../../lib/business';
import { money, pct } from '../../lib/format';
import { accLevy, incomeTax, studentLoan } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'tax-set-aside',
  category: 'business',
  title: 'How much tax should I put aside?',
  summary: 'Find how much of each invoice to move to a tax account for income tax, ACC, student loan and GST, even with a day job.',
  keywords: ['how much tax to put aside self employed nz', 'side hustle tax', 'contractor tax set aside', 'tax on second income self employed'],
  inputs: {
    invoice: { type: 'number', label: 'Invoice amount before GST', default: 2_000, min: 1, max: 10_000_000, prefix: '$' },
    profit: { type: 'number', label: 'Self-employed profit you expect this year', default: 40_000, min: 1, max: 10_000_000, prefix: '$' },
    costs: { type: 'number', label: 'Share of invoices that goes on costs', default: 10, min: 0, max: 99, suffix: '%' },
    wages: { type: 'number', label: 'Wages or salary from a job', default: 0, min: 0, max: 10_000_000, prefix: '$', help: 'A year, before tax. Your employer already takes tax from this.' },
    levy: { type: 'number', label: 'ACC work levies per $100', default: AVERAGE_WORK_LEVY, min: 0, max: 20, prefix: '$', help: 'Average for 2026/27. Yours depends on your industry.' },
    gst: { type: 'checkbox', label: 'I charge GST', default: false },
    loan: { type: 'checkbox', label: 'I have a student loan', default: false },
  },
  how: [
    'It finds the extra income tax, ACC levies and student loan caused by your self-employed profit on top of any wages, as a share of that profit. That share is then taken from the invoice after costs.',
    'If you charge GST, the 15% you add is held back in full. You can use some of it for GST you have paid on costs.',
    'Uses 2026/27 rates. Full-time self-employed people earning under $50,501 pay ACC on that minimum, so their levies can be higher than shown.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'acc-levies', 'ird-student-loan'],
  run({ invoice, profit, costs, wages, levy, gst, loan }) {
    const extra = (f: (n: number) => number) => f(wages + profit) - f(wages);
    const work = (Math.min(profit, RATES.acc.maxEarnings) * levy) / 100;
    const share = (extra(incomeTax) + extra(accLevy) + work + (loan ? extra(studentLoan) : 0)) / profit;
    const tax = invoice * (1 - costs / 100) * share;
    const held = gst ? invoice * RATES.gst : 0;
    return {
      results: [
        { label: 'Put aside from this invoice', value: money(tax + held) },
        { label: 'For tax and levies', value: money(tax) },
        { label: 'For GST', value: money(held) },
        { label: 'Share of the invoice before GST', value: pct((tax / invoice) * 100, 1) },
        { label: 'Left after tax and costs', value: money(invoice * (1 - costs / 100) - tax) },
      ],
    };
  },
});
