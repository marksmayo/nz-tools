import { money } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'final-pay',
  category: 'work-leave',
  title: 'Final pay calculator',
  summary: 'Add up your last pay: final wages, untaken annual leave, days in lieu and 8% holiday pay since your last anniversary.',
  keywords: ['final pay calculator nz', 'holiday pay when you leave a job', 'annual leave paid out', 'last pay'],
  inputs: {
    wages: { type: 'number', label: 'Wages still owed', default: 2_400, min: 0, max: 1_000_000, prefix: '$', help: 'Ordinary pay to your last day that has not been paid yet.' },
    since: { type: 'number', label: 'Gross earnings since your last anniversary', default: 30_000, min: 0, max: 2_500_000, prefix: '$', help: 'Before tax, including the wages still owed above.' },
    ordinary: { type: 'number', label: 'Ordinary weekly pay', default: 1_200, min: 0, max: 50_000, prefix: '$' },
    average: { type: 'number', label: 'Average weekly earnings, last 12 months', default: 1_250, min: 0, max: 50_000, prefix: '$' },
    weeks: { type: 'number', label: 'Untaken leave you are entitled to', default: 2, min: 0, max: 104, suffix: 'weeks', help: 'Leave from completed years only, not leave still building up.' },
    lieu: { type: 'number', label: 'Days in lieu not taken', default: 1, min: 0, max: 100, suffix: 'days' },
    daily: { type: 'number', label: 'Pay for a normal day', default: 240, min: 0, max: 10_000, prefix: '$' },
    advance: { type: 'number', label: 'Holiday pay already paid in advance', default: 0, min: 0, max: 1_000_000, prefix: '$', help: 'Leave taken before you were entitled to it, or 8% paid with your wages, since your last anniversary.' },
  },
  how: [
    'Untaken leave from completed years is paid at the greater of ordinary weekly pay and average weekly earnings.',
    'For the part year since your last anniversary you get 8% of gross earnings, and those earnings include the leave and days in lieu paid in your final pay. Holiday pay already paid in advance comes off.',
    'If a public holiday falls inside the time your untaken leave would have covered, you may be owed that day as well. Notice in lieu, bonuses and deductions are not included.',
  ],
  sources: ['employment-leave'],
  run({ wages, since, ordinary, average, weeks, lieu, daily, advance }) {
    if (wages > since) throw new ToolError('Earnings since your anniversary should include the wages still owed, so they cannot be lower.');
    const leave = weeks * Math.max(ordinary, average);
    const lieuPay = lieu * daily;
    const eight = Math.max(0, (since + leave + lieuPay) * 0.08 - advance);
    return {
      results: [
        { label: 'Final pay before tax', value: money(wages + leave + lieuPay + eight) },
        { label: 'Wages owed', value: money(wages) },
        { label: 'Untaken annual leave', value: money(leave) },
        { label: 'Days in lieu', value: money(lieuPay) },
        { label: '8% since your anniversary', value: money(eight) },
      ],
    };
  },
});
