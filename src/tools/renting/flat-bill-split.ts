import { money, num } from '../../lib/format';
import { parseRows, sum } from '../../lib/renting';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'flat-bill-split',
  category: 'renting',
  title: 'Flat bill splitter with days away',
  summary: 'Split a power, water or internet bill between flatmates, with a fair discount for anyone who was away.',
  keywords: ['split bills flatmates', 'flat power bill split', 'flatmate away bill calculator', 'flatting bills nz'],
  inputs: {
    bill: { type: 'number', label: 'Total bill', default: 280, min: 0.01, max: 100_000, prefix: '$' },
    fixed: { type: 'number', label: 'Fixed charges in the bill', default: 60, min: 0, max: 100_000, prefix: '$', help: 'Daily line charges or internet plans that cost the same whoever is home.' },
    days: { type: 'number', label: 'Days the bill covers', default: 30, min: 1, max: 366, integer: true, suffix: 'days' },
    flatmates: { type: 'textarea', label: 'Flatmates and days away', default: 'Aroha, 0\nBen, 10\nMei, 0', help: 'One per line: name, days away.' },
  },
  how: ['Fixed charges are split evenly. The rest is split by the number of days each person was home, so someone away for a third of the bill pays a third less of the usage.'],
  run({ bill, fixed, days, flatmates }) {
    const rows = parseRows(flatmates, 1, 'Ben, 10');
    if (fixed > bill) throw new ToolError('Fixed charges cannot be more than the whole bill.');
    if (rows.some((r) => r.values[0] > days)) throw new ToolError('Nobody can be away for more days than the bill covers.');
    const home = rows.map((r) => days - r.values[0]);
    const total = sum(home);
    if (total === 0) throw new ToolError('At least one flatmate needs to have been home for a day.');
    const perDay = (bill - fixed) / total;
    const pays = home.map((d) => fixed / rows.length + d * perDay);
    return {
      results: [
        ...rows.map((r, i) => ({ label: `${r.name} pays`, value: money(pays[i]) })),
        { label: 'Usage cost per person per day', value: money(perDay) },
      ],
      tables: [{
        caption: 'How the bill was split', head: ['Flatmate', 'Days home', 'Fixed share', 'Usage share', 'Total'],
        rows: rows.map((r, i) => [r.name, num(home[i]), money(fixed / rows.length), money(home[i] * perDay), money(pays[i])]),
      }],
    };
  },
});
