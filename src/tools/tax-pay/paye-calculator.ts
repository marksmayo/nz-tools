import { money, pct } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { defineTool } from '../../lib/types';

const PERIODS = { annual: 1, monthly: 12, fortnightly: 26, weekly: 52 } as const;

export default defineTool({
  slug: 'paye-calculator',
  category: 'tax-pay',
  title: 'PAYE take-home pay calculator',
  summary: 'See what lands in your account each week, fortnight or month after PAYE, ACC, KiwiSaver and student loan for 2026/27.',
  keywords: ['paye calculator nz', 'take home pay', 'net pay calculator', 'income tax calculator nz'],
  inputs: {
    pay: { type: 'number', label: 'Pay before tax', default: 75_000, min: 0, max: 10_000_000, prefix: '$' },
    period: { type: 'select', label: 'Paid per', options: { annual: 'Year', monthly: 'Month', fortnightly: 'Fortnight', weekly: 'Week' }, default: 'annual' },
    kiwisaver: { type: 'select', label: 'KiwiSaver contribution', options: { '0.0': 'None', '3.0': '3%', '3.5': '3.5%', '4.0': '4%', '6.0': '6%', '8.0': '8%', '10.0': '10%' }, default: '3.5' },
    loan: { type: 'checkbox', label: 'I have a student loan', default: false },
  },
  how: [
    'Your pay is scaled to a full year, then taxed through the 2026/27 brackets as your main job (tax code M).',
    "The ACC earners’ levy is 1.75% on earnings up to $156,641. KiwiSaver comes off pay before tax, and student loans take 12% of earnings over $24,128.",
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-kiwisaver', 'ird-student-loan'],
  run({ pay, period, kiwisaver, loan }) {
    const t = takeHome(pay * PERIODS[period], { kiwisaver: Number(kiwisaver) / 100, hasStudentLoan: loan });
    const rows: [string, number][] = [
      ['Pay before tax', t.gross], ['Income tax', t.tax], ['ACC levy', t.acc], ['KiwiSaver', t.kiwisaver],
      ['Student loan', t.studentLoan], ['Take-home pay', t.net],
    ];
    return {
      results: [
        { label: 'Take-home pay each week', value: money(t.net / 52) },
        { label: 'Take-home pay each fortnight', value: money(t.net / 26) },
        { label: 'Take-home pay each month', value: money(t.net / 12) },
        { label: 'Take-home pay each year', value: money(t.net) },
        { label: 'Share of pay kept', value: pct(t.gross === 0 ? 0 : (t.net / t.gross) * 100, 1) },
      ],
      tables: [{
        caption: 'Where your pay goes',
        head: ['Item', 'Year', 'Month', 'Fortnight', 'Week'],
        rows: rows.map(([name, v]) => [name, ...[1, 12, 26, 52].map((d) => money(v / d))]),
      }],
    };
  },
});
