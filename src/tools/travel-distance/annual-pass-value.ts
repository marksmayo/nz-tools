import { money, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'annual-pass-value',
  category: 'travel-distance',
  title: 'Is a season ski pass worth it?',
  summary: 'Find how many ski days it takes for a season pass to beat day passes, and what you save or lose on the days you plan.',
  keywords: ['season pass worth it', 'ski pass nz break even', 'ruapehu season pass', 'cardrona season pass value'],
  inputs: {
    season: { type: 'number', label: 'Season pass price', default: 900, min: 1, max: 20_000, prefix: '$', help: 'An example. Early-bird prices are usually much lower.' },
    day: { type: 'number', label: 'Day pass price', default: 160, min: 0, max: 1000, prefix: '$', help: 'An example. Use the price for the days you would go.' },
    perk: { type: 'number', label: 'Pass holder discounts each day', default: 0, min: 0, max: 500, prefix: '$', help: 'What you would save on food, rental or lessons.' },
    days: { type: 'number', label: 'Days you expect to ski', default: 6, min: 0, max: 200, integer: true, suffix: 'days' },
    closed: { type: 'number', label: 'Days lost to weather', default: 1, min: 0, max: 200, integer: true, suffix: 'days', help: 'Planned days when the field is closed or you stay home.' },
  },
  how: [
    'The break-even point is the season pass price divided by what each day on the snow saves you, rounded up to a whole day. Days lost to weather are taken off your plan first.',
    'The same sum works for zoo, pool, theme park and gym passes.',
  ],
  run({ season, day, perk, days, closed }) {
    const worth = day + perk;
    if (worth === 0) throw new ToolError('Enter a day pass price or a daily discount above $0.');
    const even = Math.ceil(season / worth);
    const skied = Math.max(0, days - closed);
    const gain = skied * worth - season;
    const top = Math.max(1, Math.ceil((Math.max(even, skied) * 1.25) / 50));
    const axis = Array.from({ length: Math.floor((Math.max(even, skied) * 1.25) / top) + 1 }, (_, i) => i * top);
    return {
      results: [
        { label: 'Break-even', value: plural(even, 'day') },
        { label: 'Verdict', value: gain >= 0 ? `Season pass, ahead by ${money(gain)}` : `Day passes, cheaper by ${money(-gain)}` },
        { label: 'Days you would get', value: plural(skied, 'day') },
        { label: 'Season pass cost per day', value: skied ? money(season / skied) : 'No days skied' },
      ],
      charts: [{
        type: 'line', title: 'Cost by days skied', labels: axis.map(String), xLabel: 'Days', format: 'money',
        series: [{ name: 'Day passes', values: axis.map((d) => d * worth) }, { name: 'Season pass', values: axis.map(() => season) }],
      }],
      notes: ['Check refund terms. Many season passes are not refunded for a poor snow year or an injury.'],
    };
  },
});
