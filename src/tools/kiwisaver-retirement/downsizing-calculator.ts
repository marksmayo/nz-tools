import { payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { inflationField, periodRate, realReturn } from '../../lib/kiwisaver-retirement';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'downsizing-calculator',
  category: 'kiwisaver-retirement',
  title: 'Downsizing in retirement calculator',
  summary: 'See how much cash you free up by selling and buying a smaller home, and the weekly income it could give you.',
  keywords: ['downsizing calculator nz', 'sell house retirement', 'downsize home retirement income', 'cost of downsizing nz'],
  inputs: {
    sell: { type: 'number', label: 'Sale price of your home', default: 950_000, min: 1, max: 100_000_000, prefix: '$' },
    mortgage: { type: 'number', label: 'Mortgage to repay', default: 0, min: 0, max: 100_000_000, prefix: '$' },
    commission: { type: 'number', label: 'Agent commission including GST', default: 3.5, min: 0, max: 10, suffix: '%', help: 'An estimate. Ask agents for a written quote.' },
    buy: { type: 'number', label: 'Price of the smaller home', default: 650_000, min: 0, max: 100_000_000, prefix: '$' },
    costs: { type: 'number', label: 'Legal, marketing, moving and setup costs', default: 15_000, min: 0, max: 1_000_000, prefix: '$', help: 'An estimate to replace with quotes.' },
    saving: { type: 'number', label: 'Lower running costs', default: 40, min: 0, max: 5_000, prefix: '$', suffix: 'a week', help: 'Rates, insurance, power and upkeep, less any body corporate fee.' },
    years: { type: 'number', label: 'Spread the cash over', default: 20, min: 1, max: 50, integer: true, suffix: 'years' },
    ret: { type: 'number', label: 'Return on the cash', default: 3.5, min: 0, max: 15, suffix: '% a year', help: 'An assumption, after fees and tax.' },
    inflation: inflationField,
  },
  how: [
    'Cash freed is the sale price less the mortgage, commission, other costs and the new home. The weekly income uses up that cash over the years you choose, rising with inflation, plus what you save on running costs.',
    'NZ Super is not affected by savings. The Accommodation Supplement, residential care subsidy and some other help are means tested, so more cash in the bank can reduce them. Talk to a lawyer before signing, above all for a retirement village.',
  ],
  sources: ['sorted', 'wi-super'],
  run({ sell, mortgage, commission, buy, costs, saving, years, ret, inflation }) {
    const agent = (sell * commission) / 100;
    const cash = sell - mortgage - agent - costs - buy;
    if (cash <= 0) throw new ToolError('This move does not free up any cash. Try a lower purchase price or lower costs.');
    const income = (payment(cash, periodRate(realReturn(ret, inflation), 12), years * 12) * 12) / 52;
    return {
      results: [
        { label: 'Cash freed up', value: money(cash, 0) },
        { label: 'Weekly income from the cash', value: money(income) },
        { label: 'Better off each week in total', value: money(income + saving) },
        { label: 'Cost of making the move', value: money(agent + costs, 0) },
      ],
      tables: [{
        caption: 'Where the sale money goes',
        head: ['Item', 'Amount'],
        rows: [['Sale price', sell], ['Mortgage', -mortgage], ['Agent commission', -agent], ['Other costs', -costs], ['Smaller home', -buy], ['Cash freed up', cash]]
          .map(([name, v]) => [name as string, money(v as number, 0)]),
      }],
    };
  },
});
