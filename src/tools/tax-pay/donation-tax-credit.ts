import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'donation-tax-credit',
  category: 'tax-pay',
  title: 'Donation tax credit calculator',
  summary: 'See how much you can claim back from Inland Revenue on donations to charities, schools and churches.',
  keywords: ['donation tax credit nz', 'claim donations ird', 'charity tax rebate nz', 'school donations tax back'],
  inputs: {
    donated: { type: 'number', label: 'Donations with receipts', default: 600, min: 5, max: 100_000_000, prefix: '$', help: 'For one tax year, 1 April to 31 March.' },
    income: { type: 'number', label: 'Your taxable income', default: 65_000, min: 0, max: 100_000_000, prefix: '$', suffix: 'a year' },
    partner: { type: 'number', label: 'Partner’s taxable income', default: 0, min: 0, max: 100_000_000, prefix: '$', suffix: 'a year', help: 'Only matters if you gave more than you earned. Leave at 0 if you have no partner.' },
  },
  how: [
    'You can claim one third (33.33 cents in the dollar) of donations of $5 or more to approved donee organisations. The donations you claim on cannot be more than your taxable income for that year.',
    'If you gave more than your income, a partner can claim on the rest, up to their own taxable income.',
    'You need receipts, and usually have four years to claim. Payroll giving already gives you the credit in each pay, so do not claim it again. Raffle tickets, event tickets and most crowdfunding gifts do not count.',
  ],
  sources: ['ird-donations'],
  run({ donated, income, partner }) {
    const mine = Math.min(donated, income);
    const theirs = Math.min(donated - mine, partner);
    const credit = (mine + theirs) / 3;
    return {
      results: [
        { label: 'Total you can claim back', value: money(credit) },
        { label: 'Your claim', value: money(mine / 3) },
        { label: 'Partner’s claim', value: money(theirs / 3) },
        { label: 'What the giving really costs', value: money(donated - credit) },
        { label: 'Donations that earn no credit', value: money(donated - mine - theirs) },
      ],
    };
  },
});
