import { money, pct } from '../../lib/format';
import { grossFromNet, takeHome } from '../../lib/tax';
import { kiwisaverField, loanField, payOptions, PERIOD_NAMES, PERIODS } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'gross-from-net-pay',
  category: 'tax-pay',
  title: 'Net to gross pay calculator',
  summary: 'Enter the take-home pay you want and see the salary before tax you would need to earn it.',
  keywords: ['net to gross calculator nz', 'reverse paye calculator', 'gross salary from take home pay', 'salary needed for take home'],
  inputs: {
    net: { type: 'number', label: 'Take-home pay you want', default: 1_200, min: 1, max: 1_000_000, prefix: '$' },
    period: { type: 'select', label: 'Per', options: PERIOD_NAMES, default: 'weekly' },
    kiwisaver: kiwisaverField,
    loan: loanField,
  },
  how: [
    'The tool searches for the annual pay that leaves exactly your target after 2026/27 income tax, the ACC levy, KiwiSaver and any student loan.',
    'It assumes one main job on tax code M all year. Other income, tax credits and Working for Families are left out.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-student-loan', 'ird-kiwisaver'],
  run({ net, period, kiwisaver, loan }) {
    const per = PERIODS[period];
    const options = payOptions(kiwisaver, loan);
    const t = takeHome(grossFromNet(net * per, options), options);
    const rows: [string, number][] = [
      ['Pay before tax', t.gross], ['Income tax', t.tax], ['ACC levy', t.acc], ['KiwiSaver', t.kiwisaver],
      ['Student loan', t.studentLoan], ['Take-home pay', t.net],
    ];
    const name = PERIOD_NAMES[period].toLowerCase();
    return {
      results: [
        { label: 'Salary needed before tax', value: money(t.gross) },
        { label: 'That is per week before tax', value: money(t.gross / 52) },
        { label: 'Hourly rate for 40 hours a week', value: money(t.gross / 2080) },
        { label: 'Share taken in deductions', value: pct((1 - t.net / t.gross) * 100, 1) },
      ],
      tables: [{
        caption: 'Check: from gross back to net',
        head: per === 1 ? ['Item', 'Year'] : ['Item', 'Year', `Per ${name}`],
        rows: rows.map(([label, v]) => (per === 1 ? [label, money(v)] : [label, money(v), money(v / per)])),
      }],
    };
  },
});
