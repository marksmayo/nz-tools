import { diffDays } from '../../lib/dates';
import { money, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'late-payment-interest',
  category: 'business',
  title: 'Late invoice interest calculator',
  summary: 'Work out the interest to charge on an overdue invoice from the due date, your contract rate and any late fee.',
  keywords: ['late payment interest nz', 'overdue invoice interest', 'interest on unpaid invoice', 'late payment fee small business'],
  inputs: {
    amount: { type: 'number', label: 'Amount overdue', default: 4_600, min: 0.01, max: 100_000_000, prefix: '$' },
    due: { type: 'date', label: 'Due date', default: '2026-10-20' },
    paid: { type: 'date', label: 'Date paid, or today', default: 'today' },
    rate: { type: 'number', label: 'Interest rate in your terms', default: 12, min: 0, max: 100, suffix: '% a year', help: 'An example. Use the rate in the contract or terms the customer agreed to.' },
    fee: { type: 'number', label: 'Fixed late fee in your terms', default: 0, min: 0, max: 100_000, prefix: '$' },
  },
  how: [
    'Simple interest is charged by the day: the amount times the yearly rate, divided by 365, times days after the due date. Interest is not charged on interest.',
    'You can generally only charge interest or a late fee if your terms said so before the work was done, and it should be a fair reflection of what late payment costs you. If a dispute reaches court, a judge can award interest under other rules. Get legal advice for large debts.',
  ],
  sources: ['govt'],
  run({ amount, due, paid, rate, fee }) {
    const days = Math.max(0, diffDays(due, paid));
    const daily = (amount * rate) / 100 / 365;
    const interest = daily * days;
    const late = days > 0 ? fee : 0;
    return {
      results: [
        { label: 'Interest owed', value: money(interest) },
        { label: 'Total to collect', value: money(amount + interest + late) },
        { label: 'Overdue by', value: plural(days, 'day') },
        { label: 'Interest for each extra day', value: money(daily) },
      ],
      notes: days > 0 ? [] : ['This invoice is not overdue yet.'],
    };
  },
});
