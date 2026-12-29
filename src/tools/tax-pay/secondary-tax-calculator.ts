import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { KIWISAVER, loanField, PERIOD_NAMES, PERIODS, SECONDARY, secondary, taxOnTop } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'secondary-tax-calculator',
  category: 'tax-pay',
  title: 'Secondary tax calculator',
  summary: 'Find the secondary tax code for a second job, what you take home from it, and how much extra tax you may get back.',
  keywords: ['secondary tax calculator nz', 'second job tax', 'secondary tax code', 'secondary tax rates nz'],
  inputs: {
    main: { type: 'number', label: 'Main job pay before tax', default: 50_000, min: 0, max: 10_000_000, prefix: '$', suffix: 'a year' },
    second: { type: 'number', label: 'Second job pay before tax', default: 300, min: 1, max: 10_000_000, prefix: '$' },
    period: { type: 'select', label: 'Second job paid per', options: PERIOD_NAMES, default: 'weekly' },
    kiwisaver: { type: 'select', label: 'KiwiSaver from the second job', options: KIWISAVER, default: '3.5' },
    loan: loanField,
  },
  how: [
    'The code depends on your total income for the year from all sources. The second job is then taxed at one flat rate, instead of moving through the brackets.',
    "The ACC earners’ levy of 1.75% comes off every dollar of a second job. If your combined earnings pass $156,641 you pay too much levy, and can ask ACC for the extra back. A student loan takes 12% of every dollar from the second job, because the repayment threshold is used up by the main job.",
    'If your main job pays less than the student loan threshold, or the flat rate is a poor fit, ask Inland Revenue about a special deduction rate or a tailored tax code.',
  ],
  sources: ['ird-tax-codes', 'ird-tax-rates', 'ird-acc', 'ird-student-loan'],
  run({ main, second, period, kiwisaver, loan }) {
    const per = PERIODS[period];
    const extra = second * per;
    const { code, rate } = secondary(main + extra);
    const tax = extra * rate;
    const acc = extra * RATES.acc.earnersLevy;
    const ks = (extra * Number(kiwisaver)) / 100;
    const sl = loan ? extra * RATES.studentLoan.rate : 0;
    const net = extra - tax - acc - ks - sl;
    const gap = tax - taxOnTop(main, extra);
    return {
      results: [
        { label: 'Secondary tax code', value: loan ? `${code} SL` : code },
        { label: `Take-home per ${PERIOD_NAMES[period].toLowerCase()}`, value: money(net / per) },
        { label: 'Take-home a year', value: money(net) },
        { label: 'Flat tax rate before ACC', value: pct(rate * 100) },
        { label: 'Income tax overpaid in the year', value: money(gap) },
      ],
      tables: [
        {
          caption: 'Where the second pay goes in a year',
          head: ['Item', 'Amount'],
          rows: [['Pay before tax', extra], ['Income tax', tax], ['ACC levy', acc], ['KiwiSaver', ks], ['Student loan', sl], ['Take-home pay', net]]
            .map(([name, v]) => [name as string, money(v as number)]),
        },
        {
          caption: 'Secondary tax codes',
          head: ['Code', 'Total income up to', 'Rate before ACC'],
          rows: SECONDARY.map((b) => [b.code, Number.isFinite(b.upTo) ? money(b.upTo, 0) : 'No limit', pct(b.rate * 100)]),
        },
      ],
      notes: ['With the right code you can only overpay income tax, never underpay. The extra comes back after 31 March, when Inland Revenue works out your whole year.'],
    };
  },
});
