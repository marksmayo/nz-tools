import { money } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'acc-weekly-compensation',
  category: 'work-leave',
  title: 'ACC weekly compensation calculator',
  summary: 'Estimate ACC payments while you are off work injured: 80% of your pay, who covers the first week and what you lose.',
  keywords: ['ACC weekly compensation', 'ACC 80% calculator', 'ACC first week employer', 'off work injured nz'],
  inputs: {
    earnings: { type: 'number', label: 'Weekly pay before tax', default: 1_400, min: 1, max: 100_000, prefix: '$', help: 'Your average before the injury. ACC works this out from your past earnings.' },
    weeks: { type: 'number', label: 'Weeks off work', default: 6, min: 1, max: 260, integer: true, suffix: 'weeks' },
    where: { type: 'select', label: 'Where the injury happened', options: { work: 'At work', other: 'Anywhere else' }, default: 'other' },
    cap: { type: 'number', label: 'Most ACC pays a week', default: 2_466.2, min: 1, max: 20_000, prefix: '$', help: 'Before tax. $2,466.20 was reported from 1 July 2026; check ACC for the current figure.' },
  },
  how: [
    'If you cannot work because of a covered injury, ACC pays 80% of your weekly earnings from the eighth day, up to a maximum.',
    'For the first week, your employer pays 80% if you were hurt at work. If you were hurt anywhere else ACC does not cover that week, but you can use sick or annual leave.',
    'After tax figures treat the payment as your income for a whole year, with 2026/27 tax and ACC levy. Low full-time earners can get a minimum rate, and part-time work while you recover reduces the payment. ACC makes the final decision.',
  ],
  sources: ['acc-weekly', 'ird-tax-rates'],
  run({ earnings, weeks, where, cap }) {
    const weekly = Math.min(cap, earnings * 0.8);
    const first = where === 'work' ? earnings * 0.8 : 0;
    const total = first + weekly * (weeks - 1);
    return {
      results: [
        { label: 'ACC payment a week before tax', value: money(weekly) },
        { label: 'ACC payment a week after tax', value: money(takeHome(weekly * 52).net / 52) },
        { label: 'First week from your employer', value: money(first) },
        { label: 'Total while off work', value: money(total) },
        { label: 'Pay you miss out on', value: money(earnings * weeks - total) },
      ],
      notes: earnings * 0.8 > cap ? ['Your payment is limited by the weekly maximum.'] : [],
    };
  },
});
