import { money, pct } from '../../lib/format';
import { LINE_HELP, parseLines } from '../../lib/household-budget';
import { percent } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'subscription-cost',
  category: 'household-budget',
  title: 'Subscription cost audit',
  summary: 'Add up streaming, apps, gym and other subscriptions to see the yearly bill, the 10-year cost and which one takes the most.',
  keywords: ['subscription calculator', 'how much am i spending on subscriptions', 'streaming cost nz', 'subscription audit'],
  inputs: {
    subs: {
      type: 'textarea', label: 'Your subscriptions', help: LINE_HELP,
      default: 'TV streaming, 20, monthly\nMusic, 18, monthly\nGym, 22, weekly\nCloud storage, 60, yearly',
    },
    rise: percent('Yearly price rises', 5, { max: 50, help: 'An estimate for the 10-year total. Use 0 for no rises.' }),
  },
  how: [
    'Every subscription is turned into a yearly cost and added up. The 10-year total raises the bill once a year by the percentage you enter.',
    'The example prices are made up. Check your bank and card statements for the last year so you catch the ones billed once a year.',
  ],
  run({ subs, rise }) {
    const lines = parseLines(subs).map((l) => ({ name: l.name, year: l.amount * l.times })).sort((a, b) => b.year - a.year);
    const year = lines.reduce((t, l) => t + l.year, 0);
    if (year === 0) throw new ToolError('Add at least one subscription with a price.');
    const decade = Array.from({ length: 10 }, (_, i) => year * (1 + rise / 100) ** i).reduce((t, v) => t + v, 0);
    return {
      results: [
        { label: 'Subscriptions cost a year', value: money(year) },
        { label: 'A month', value: money(year / 12) },
        { label: 'Over 10 years', value: money(decade, 0) },
        { label: 'Biggest one', value: lines[0].name },
      ],
      tables: [{
        caption: 'Dearest first', head: ['Subscription', 'A year', 'Share'],
        rows: lines.map((l) => [l.name, money(l.year), pct((l.year / year) * 100, 1)]),
      }],
    };
  },
});
