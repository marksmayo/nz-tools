import { money, pct } from '../../lib/format';
import { livingField, superWeekly } from '../../lib/kiwisaver-retirement';
import { defineTool, ToolError } from '../../lib/types';

const item = (label: string, value: number) =>
  ({ type: 'number', label, default: value, min: 0, max: 20_000, prefix: '$', suffix: 'a week' }) as const;

export default defineTool({
  slug: 'retirement-spending-gap',
  category: 'kiwisaver-retirement',
  title: 'Retirement spending gap',
  summary: 'Add up a weekly retirement budget and compare it with NZ Super to see how much you need to find yourself.',
  keywords: ['can i live on nz super', 'retirement budget nz', 'nz super shortfall', 'cost of living in retirement nz'],
  inputs: {
    living: livingField,
    home: { ...item('Rates, rent, insurance and repairs', 180), help: 'The amounts shown are examples. Replace them with your own.' },
    food: item('Food and household', 150),
    power: item('Power, water, phone and internet', 80),
    transport: item('Car and transport', 80),
    health: item('Health and health insurance', 60),
    fun: item('Travel, gifts, hobbies and eating out', 120),
    extra: { ...item('Other income after tax', 0), help: 'Interest, rent, part-time work or an overseas pension you keep.' },
  },
  how: [
    'Your weekly budget is compared with NZ Super after tax on code M, at the rates from 1 April 2026. For a couple, both NZ Super payments are counted, so enter spending for both of you.',
    'If housing costs are high for your income, you may be able to get the Accommodation Supplement, a rates rebate or other help. Ask Work and Income or your council. The Winter Energy Payment is not included.',
  ],
  sources: ['wi-super', 'sorted'],
  run({ living, extra, ...costs }) {
    const parts: [string, number][] = [
      ['Home', costs.home], ['Food and household', costs.food], ['Power and phone', costs.power],
      ['Transport', costs.transport], ['Health', costs.health], ['Travel and fun', costs.fun],
    ];
    const spend = parts.reduce((sum, [, v]) => sum + v, 0);
    if (spend === 0) throw new ToolError('Enter at least one weekly cost.');
    const pension = superWeekly(living);
    const gap = spend - pension - extra;
    const say = (n: number) => `${money(Math.abs(n))} ${n > 0 ? 'short' : 'to spare'}`;
    return {
      results: [
        { label: 'Each week you are', value: say(gap) },
        { label: 'Each year you are', value: say(gap * 52) },
        { label: 'Weekly spending', value: money(spend) },
        { label: 'NZ Super each week', value: money(pension) },
        { label: 'Share of spending NZ Super covers', value: pct((pension / spend) * 100, 1) },
      ],
      charts: [{
        type: 'bar', title: 'Weekly spending', labels: parts.map(([n]) => n), format: 'money', series: [{ name: 'A week', values: parts.map(([, v]) => v) }],
      }],
    };
  },
});
