import { futureValue } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { balanceField, inflationField, periodRate, yearLabels } from '../../lib/kiwisaver-retirement';
import { defineTool } from '../../lib/types';

const rate = (label: string, value: number) =>
  ({ type: 'number', label, default: value, min: 0, max: 15, suffix: '% a year' }) as const;

export default defineTool({
  slug: 'kiwisaver-fund-type',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver fund type comparison',
  summary: 'Compare projected balances in conservative, balanced, growth and aggressive KiwiSaver funds over your time frame.',
  keywords: ['kiwisaver fund types', 'growth vs balanced kiwisaver', 'conservative or growth fund', 'aggressive kiwisaver fund'],
  inputs: {
    balance: balanceField,
    weekly: { type: 'number', label: 'Total going in', default: 90, min: 0, max: 20_000, prefix: '$', suffix: 'a week', help: 'From you, your employer after tax, and the government.' },
    years: { type: 'number', label: 'Years until you need the money', default: 25, min: 1, max: 50, integer: true, suffix: 'years' },
    conservative: rate('Conservative fund return', 2.5),
    balanced: rate('Balanced fund return', 3.5),
    growth: rate('Growth fund return', 4.5),
    aggressive: rate('Aggressive fund return', 5.5),
    inflation: inflationField,
  },
  how: [
    'The starting returns are the ones the Financial Markets Authority shows for KiwiSaver projections, after average fees and tax. They are long-run assumptions, not forecasts. You can change them.',
    'Growth and aggressive funds hold more shares. They tend to earn more over long periods, but can fall sharply in a bad year. Money you need within a few years, such as a house deposit, is usually safer in a lower-risk fund.',
    'This is general information and not financial advice. Sorted has a free tool to compare funds.',
  ],
  sources: ['fma-kiwisaver-projections', 'sorted'],
  run({ balance, weekly, years, conservative, balanced, growth, aggressive, inflation }) {
    const labels = yearLabels(years);
    const funds = [['Conservative', conservative], ['Balanced', balanced], ['Growth', growth], ['Aggressive', aggressive]] as const;
    const all = funds.map(([name, ret]) => ({
      name, ret, values: labels.map((_, y) => futureValue(balance, weekly, periodRate(ret / 100, 52), y * 52)),
    }));
    const ends = all.map((x) => x.values[years]);
    return {
      results: [
        { label: 'Gap between highest and lowest', value: money(Math.max(...ends) - Math.min(...ends), 0) },
        ...all.map((x) => ({ label: `${x.name} fund`, value: money(x.values[years], 0) })),
      ],
      tables: [{
        caption: `After ${years === 1 ? '1 year' : `${years} years`}`,
        head: ['Fund', 'Return', 'Balance', 'In today’s dollars'],
        rows: all.map((x) => [x.name, pct(x.ret), money(x.values[years], 0), money(x.values[years] / (1 + inflation / 100) ** years, 0)]),
      }],
      charts: [{
        type: 'line', title: 'Projected balance by fund type', labels, xLabel: 'Years', format: 'money',
        series: all.map(({ name, values }) => ({ name, values })),
      }],
    };
  },
});
