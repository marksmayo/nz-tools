import { presentValue } from '../../lib/finance';
import { money } from '../../lib/format';
import { inflationField, livingField, periodRate, realReturn, superWeekly } from '../../lib/kiwisaver-retirement';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'retirement-savings-target',
  category: 'kiwisaver-retirement',
  title: 'Retirement savings target',
  summary: 'Work out the lump sum you need at retirement to live on the amount you want on top of NZ Super.',
  keywords: ['how much do i need to retire nz', 'retirement savings calculator nz', 'retirement nest egg', 'retirement lump sum nz'],
  inputs: {
    living: livingField,
    spend: { type: 'number', label: 'Household spending wanted', default: 900, min: 1, max: 50_000, prefix: '$', suffix: 'a week', help: 'In today’s dollars.' },
    other: { type: 'number', label: 'Other income after tax', default: 0, min: 0, max: 50_000, prefix: '$', suffix: 'a week', help: 'Such as rent or part-time work that lasts all through retirement.' },
    retire: { type: 'number', label: 'Retirement age', default: 65, min: 65, max: 80, integer: true, suffix: 'years', help: '65 or older, when NZ Super is paid.' },
    until: { type: 'number', label: 'Make it last until age', default: 90, min: 81, max: 110, integer: true, suffix: 'years' },
    toGo: { type: 'number', label: 'Years until you retire', default: 15, min: 0, max: 50, integer: true, suffix: 'years' },
    ret: { type: 'number', label: 'Return in retirement', default: 3.5, min: 0, max: 15, suffix: '% a year', help: 'An assumption, after fees and tax.' },
    inflation: inflationField,
  },
  how: [
    'NZ Super after tax on code M and your other income come off your spending first. Savings have to cover the rest every month until the age you choose, and then run out.',
    'Returns are reduced by inflation, so the answer is in today’s dollars and your spending keeps its buying power. NZ Super is assumed to keep up with prices.',
    'Many people live past 90. One-off costs such as a car, home repairs or care are not included, so add a buffer.',
  ],
  sources: ['wi-super', 'sorted', 'fma-kiwisaver-projections'],
  run({ living, spend, other, retire, until, toGo, ret, inflation }) {
    const pension = superWeekly(living);
    const gap = Math.max(0, spend - other - pension);
    const months = (until - retire) * 12;
    const need = presentValue((gap * 52) / 12, periodRate(realReturn(ret, inflation), 12), months);
    const ages = [85, 90, 95, 100];
    return {
      results: [
        { label: 'Savings needed at retirement', value: money(need, 0) },
        { label: 'In the dollars of that time', value: money(need * (1 + inflation / 100) ** toGo, 0) },
        { label: 'Gap to cover each week', value: money(gap) },
        { label: 'NZ Super each week', value: money(pension) },
      ],
      tables: [{
        caption: 'If the money has to last longer or shorter',
        head: ['Last until', 'Savings needed'],
        rows: ages.map((a) => [`Age ${a}`, money(presentValue((gap * 52) / 12, periodRate(realReturn(ret, inflation), 12), (a - retire) * 12), 0)]),
      }],
    };
  },
});
