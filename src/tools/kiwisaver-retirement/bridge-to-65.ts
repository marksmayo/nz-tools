import { futureValue, payment, presentValue } from '../../lib/finance';
import { money, plural } from '../../lib/format';
import { ageField, inflationField, periodRate, realReturn } from '../../lib/kiwisaver-retirement';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'bridge-to-65',
  category: 'kiwisaver-retirement',
  title: 'Bridging the gap to 65',
  summary: 'Work out the savings you need outside KiwiSaver to stop work before 65, when KiwiSaver and NZ Super start.',
  keywords: ['retire before 65 nz', 'retire at 60 nz', 'savings outside kiwisaver', 'early retirement before nz super'],
  inputs: {
    age: { ...ageField, default: 50, max: 63 },
    stop: { type: 'number', label: 'Age you want to stop work', default: 60, min: 19, max: 64, integer: true, suffix: 'years' },
    spend: { type: 'number', label: 'Spending until 65', default: 900, min: 1, max: 100_000, prefix: '$', suffix: 'a week', help: 'In today’s dollars.' },
    income: { type: 'number', label: 'Other income after tax until 65', default: 0, min: 0, max: 100_000, prefix: '$', suffix: 'a week', help: 'Part-time work, rent or a partner’s pay.' },
    saved: { type: 'number', label: 'Saved outside KiwiSaver now', default: 60_000, min: 0, max: 1_000_000_000, prefix: '$' },
    ret: { type: 'number', label: 'Return after fees and tax', default: 3.5, min: 0, max: 15, suffix: '% a year', help: 'An assumption. Money you need soon usually belongs in lower-risk investments.' },
    inflation: inflationField,
  },
  how: [
    'You normally cannot use KiwiSaver or get NZ Super before 65, so savings outside KiwiSaver have to cover the years in between. The tool finds the amount that is used up exactly when you turn 65.',
    'Returns are reduced by inflation, so every figure is in today’s dollars. The monthly saving goes up with prices each year.',
    'This only covers the gap. Check that your KiwiSaver and NZ Super are enough after 65, because contributions stop when you stop work.',
  ],
  sources: ['wi-super', 'sorted', 'fma-kiwisaver-projections'],
  run({ age, stop, spend, income, saved, ret, inflation }) {
    if (stop <= age) throw new ToolError('The age you want to stop work must be higher than your age now.');
    const rate = periodRate(realReturn(ret, inflation), 12);
    const months = (stop - age) * 12;
    const weekly = Math.max(0, spend - income);
    const need = presentValue((weekly * 52) / 12, rate, (65 - stop) * 12);
    const grown = futureValue(saved, 0, rate, months);
    const short = Math.max(0, need - grown);
    return {
      results: [
        { label: 'Needed when you stop work', value: money(need, 0) },
        { label: 'Your savings by then', value: money(grown, 0) },
        { label: 'Still to save', value: money(short, 0) },
        { label: 'Save each month until then', value: money(payment(short / (1 + rate) ** months, rate, months)) },
        { label: 'Gap to cover', value: plural(65 - stop, 'year') },
      ],
      notes: short === 0 ? ['Your savings already cover the gap on these assumptions.'] : [],
    };
  },
});
