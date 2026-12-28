import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'gst-registration-check',
  category: 'business',
  title: 'Do I need to register for GST?',
  summary: 'Check your past and expected turnover against the $60,000 GST limit and see when a growing business could cross it.',
  keywords: ['do I need to register for gst', 'gst threshold nz 60000', 'gst registration sole trader', 'gst turnover limit'],
  inputs: {
    past: { type: 'number', label: 'Turnover in the last 12 months', default: 42_000, min: 0, max: 100_000_000, prefix: '$', help: 'Sales, not profit. Leave out wages you earn as an employee.' },
    monthly: { type: 'number', label: 'Sales you expect next month', default: 4_200, min: 0, max: 10_000_000, prefix: '$' },
    growth: { type: 'number', label: 'Growth each month after that', default: 4, min: -50, max: 50, suffix: '%' },
  },
  how: [
    'You must register when your turnover was over $60,000 in the last 12 months, or you expect it to be over $60,000 in the next 12. If only the past year was over and you can show the next 12 months will not be, Inland Revenue may not need you to register.',
    'The chart drops one month of last year and adds one expected month at a time, treating last year’s sales as spread evenly.',
    'You can register by choice below the limit. Different GST rules apply to ride-share, delivery and short-stay accommodation sold through online platforms.',
  ],
  sources: ['ird-gst'],
  run({ past, monthly, growth }) {
    const limit = RATES.gstRegistration;
    const rolling = [past];
    let next = 0;
    for (let k = 0; k < 12; k++) {
      next += monthly * (1 + growth / 100) ** k;
      rolling.push((past * (11 - k)) / 12 + next);
    }
    const verdict = next > limit ? 'Yes, register now' : past > limit ? 'Probably, check with Inland Revenue' : 'Not yet';
    return {
      results: [
        { label: 'Do you need to register?', value: verdict },
        { label: 'Expected in the next 12 months', value: money(next, 0) },
        { label: 'Room left under the limit', value: money(Math.max(0, limit - Math.max(past, next)), 0) },
        { label: 'Average month that reaches the limit', value: money(limit / 12, 0) },
      ],
      charts: [{
        type: 'line', title: 'Turnover over a rolling 12 months', labels: rolling.map((_, i) => String(i)), xLabel: 'Months from now', format: 'money',
        series: [{ name: 'Rolling turnover', values: rolling }, { name: 'GST limit', values: rolling.map(() => limit) }],
      }],
    };
  },
});
