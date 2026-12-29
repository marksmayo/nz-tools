import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { kiwisaverField, loanField, PAYDAYS, secondary, taxOnTop } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

const ANNUALISE = { weekly: 52, fortnightly: 26, monthly: 12 } as const;

export default defineTool({
  slug: 'bonus-tax-calculator',
  category: 'tax-pay',
  title: 'Bonus and lump sum tax calculator',
  summary: 'Work out the tax on a bonus, back pay or redundancy payment, and how much of it reaches your bank account.',
  keywords: ['bonus tax calculator nz', 'lump sum tax nz', 'extra pay tax rate', 'redundancy tax calculator'],
  inputs: {
    kind: { type: 'select', label: 'Type of payment', options: { bonus: 'Bonus, back pay or cashed-up leave', redundancy: 'Redundancy payment', retirement: 'Retirement payment' }, default: 'bonus' },
    amount: { type: 'number', label: 'Lump sum before tax', default: 5_000, min: 1, max: 10_000_000, prefix: '$' },
    pay: { type: 'number', label: 'Usual pay before tax', default: 1_500, min: 0, max: 1_000_000, prefix: '$', help: 'Your average over the last four weeks.' },
    period: { type: 'select', label: 'Usual pay is per', options: PAYDAYS, default: 'weekly' },
    kiwisaver: { ...kiwisaverField, showIf: { field: 'kind', in: ['bonus', 'retirement'] } },
    loan: loanField,
  },
  how: [
    'Employers scale your last four weeks of pay up to a year and add the lump sum. The bracket that total lands in sets one flat rate for the whole lump sum.',
    "The ACC earners’ levy of 1.75% is added, unless the total is over $156,641 or the payment is for redundancy or retirement. KiwiSaver does not come off redundancy pay. A student loan takes 12% of the lump sum, less any of the repayment threshold your usual pay has not used.",
    'If you are leaving your job, employers use your last two pay periods instead, which can change the rate. Taxable benefits and employee share schemes are not covered.',
  ],
  sources: ['ird-lump-sum', 'ird-tax-rates', 'ird-acc', 'ird-student-loan'],
  run({ kind, amount, pay, period, kiwisaver, loan }) {
    const annual = pay * ANNUALISE[period];
    const total = annual + amount;
    const { rate } = secondary(total);
    const accRate = kind === 'bonus' && total <= RATES.acc.maxEarnings ? RATES.acc.earnersLevy : 0;
    const paye = amount * (rate + accRate);
    const ks = kind === 'redundancy' ? 0 : (amount * Number(kiwisaver)) / 100;
    const unused = Math.max(0, RATES.studentLoan.threshold / ANNUALISE[period] - pay);
    const sl = loan ? Math.max(0, amount - unused) * RATES.studentLoan.rate : 0;
    return {
      results: [
        { label: 'Lump sum in the hand', value: money(amount - paye - ks - sl) },
        { label: 'PAYE on the lump sum', value: money(paye) },
        { label: 'Rate including ACC', value: pct((rate + accRate) * 100) },
        { label: 'KiwiSaver from the lump sum', value: money(ks) },
        { label: 'Student loan from the lump sum', value: money(sl) },
        { label: 'Yearly income used to set the rate', value: money(total) },
        { label: 'Income tax you may get back', value: money(amount * rate - taxOnTop(annual, amount)) },
      ],
      notes: ['A bonus is not taxed more over the full year. If the flat rate is higher than your real tax on the money, the difference comes back when Inland Revenue squares up the year.'],
    };
  },
});
