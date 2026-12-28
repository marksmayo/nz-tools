import { money, pct } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { kiwisaverField, loanField, payOptions } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

const MULTIPLES = { '1.0': 'Normal rate', '1.5': 'Time and a half', '2.0': 'Double time' } as const;

export default defineTool({
  slug: 'overtime-pay-after-tax',
  category: 'tax-pay',
  title: 'Overtime pay after tax',
  summary: 'Work out what overtime at normal rate, time and a half or double time adds to your pay after tax.',
  keywords: ['overtime calculator nz', 'time and a half after tax', 'double time pay nz', 'overtime tax nz'],
  inputs: {
    rate: { type: 'number', label: 'Normal hourly rate', default: 32, min: 0.01, max: 5_000, prefix: '$' },
    hours: { type: 'number', label: 'Normal hours a week', default: 40, min: 1, max: 100, suffix: 'hours' },
    overtime: { type: 'number', label: 'Overtime hours this week', default: 6, min: 0.25, max: 100, suffix: 'hours' },
    multiple: { type: 'select', label: 'Overtime rate', options: MULTIPLES, default: '1.5' },
    kiwisaver: kiwisaverField,
    loan: loanField,
  },
  how: [
    'PAYE treats each week as if you earned the same all year. The tool works out take-home pay for a normal week and for the week with overtime at 2026/27 rates, and shows the difference.',
    'New Zealand law does not set a general overtime rate. Your employment agreement decides whether you get 1.5 or 2 times. Working on a public holiday is different: at least time and a half is required by law.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-student-loan', 'employment-leave'],
  run({ rate, hours, overtime, multiple, kiwisaver, loan }) {
    const options = payOptions(kiwisaver, loan);
    const weekNet = (gross: number) => takeHome(gross * 52, options).net / 52;
    const normal = rate * hours;
    const base = weekNet(normal);
    const add = (m: number) => {
      const gross = rate * overtime * m;
      return { gross, net: weekNet(normal + gross) - base };
    };
    const chosen = add(Number(multiple));
    const all = Object.entries(MULTIPLES).map(([k, name]) => ({ name, ...add(Number(k)) }));
    return {
      results: [
        { label: 'Overtime in the hand', value: money(chosen.net) },
        { label: 'Overtime before tax', value: money(chosen.gross) },
        { label: 'In the hand per overtime hour', value: money(chosen.net / overtime) },
        { label: 'Share lost to deductions', value: pct((1 - chosen.net / chosen.gross) * 100, 1) },
        { label: 'Take-home for the week', value: money(base + chosen.net) },
      ],
      tables: [{
        caption: 'Overtime at each rate',
        head: ['Rate', 'Before tax', 'In the hand'],
        rows: all.map((r) => [r.name, money(r.gross), money(r.net)]),
      }],
      charts: [{
        type: 'bar', title: 'Overtime before and after tax', labels: all.map((r) => r.name), format: 'money',
        series: [{ name: 'Before tax', values: all.map((r) => r.gross) }, { name: 'In the hand', values: all.map((r) => r.net) }],
      }],
    };
  },
});
