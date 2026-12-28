import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'stay-home-or-work',
  category: 'family-benefits',
  title: 'Going back to work: is it worth it?',
  summary: 'See what you really gain by going back to work after tax, childcare, transport and lost Working for Families.',
  keywords: ['is it worth going back to work after baby', 'childcare cost vs working nz', 'stay at home parent calculator', 'return to work after maternity leave'],
  inputs: {
    hourly: { type: 'number', label: 'Pay before tax', default: 32, min: 0, max: 2000, prefix: '$', suffix: 'an hour' },
    hours: { type: 'number', label: 'Hours a week', default: 24, min: 1, max: 80, suffix: 'hours' },
    kiwisaver: { type: 'number', label: 'KiwiSaver contribution', default: 3.5, min: 0, max: 10, suffix: '%' },
    loan: { type: 'checkbox', label: 'I have a student loan', default: false },
    childcare: { type: 'number', label: 'Extra childcare after subsidies', default: 220, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    travel: { type: 'number', label: 'Transport and parking', default: 45, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    other: { type: 'number', label: 'Clothes, lunches and other work costs', default: 25, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    wff: { type: 'checkbox', label: 'My family gets Working for Families', default: false, help: 'Takes off 27.5 cents for each dollar earned, if family income is already over $44,900.' },
  },
  how: [
    'Pay is taxed on its own at 2026/27 rates for a full year, then childcare, transport, other costs and any drop in Working for Families come off.',
    "KiwiSaver comes off take-home pay here, though it is still your money. The result leaves out your employer's KiwiSaver contribution, future pay rises and time with your child, which may matter more than the weekly figure.",
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-wff'],
  run({ hourly, hours, kiwisaver, loan, childcare, travel, other, wff }) {
    const gross = hourly * hours;
    const t = takeHome(gross * 52, { kiwisaver: kiwisaver / 100, hasStudentLoan: loan });
    const lost = wff ? gross * RATES.wff.abatement : 0;
    const net = t.net / 52;
    const gain = net - lost - childcare - travel - other;
    return {
      results: [
        { label: 'Better off each week by', value: money(gain) },
        { label: 'Real gain for each hour worked', value: money(gain / hours) },
        { label: 'Weekly pay after deductions', value: money(net) },
        { label: 'Working for Families lost', value: money(lost) },
        { label: 'Share of pay you keep', value: pct(gross === 0 ? 0 : (gain / gross) * 100, 1) },
        { label: 'KiwiSaver you add each week', value: money(t.kiwisaver / 52) },
      ],
      charts: [{
        type: 'bar', title: 'Where the weekly pay goes', labels: ['Tax and deductions', 'WFF lost', 'Childcare', 'Transport', 'Other costs', 'Left for you'], format: 'money',
        series: [{ name: 'A week', values: [gross - net, lost, childcare, travel, other, gain] }],
      }],
    };
  },
});
