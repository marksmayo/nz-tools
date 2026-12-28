import { num, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'stock-units',
  category: 'farm-garden',
  title: 'Stock units calculator',
  summary: 'Convert your sheep, cattle and deer to stock units and see which class of stock makes up most of your farm total.',
  keywords: ['stock units calculator nz', 'su per ewe', 'how many stock units is a cow', 'stock unit conversion table'],
  inputs: {
    ewes: { type: 'number', label: 'Breeding ewes', default: 1000, min: 0, max: 100_000, integer: true },
    hoggets: { type: 'number', label: 'Hoggets', default: 300, min: 0, max: 100_000, integer: true },
    dairy: { type: 'number', label: 'Dairy cows', default: 0, min: 0, max: 100_000, integer: true },
    beef: { type: 'number', label: 'Beef breeding cows', default: 50, min: 0, max: 100_000, integer: true },
    young: { type: 'number', label: 'Rising 1 year cattle', default: 40, min: 0, max: 100_000, integer: true },
    older: { type: 'number', label: 'Rising 2 year cattle', default: 0, min: 0, max: 100_000, integer: true },
    hinds: { type: 'number', label: 'Breeding hinds', default: 0, min: 0, max: 100_000, integer: true },
    own: { type: 'checkbox', label: 'Change the stock unit values', default: false, help: 'The starting values are estimates. Use the ones your bank, valuer or adviser uses.' },
    eweSu: { type: 'number', label: 'SU per ewe', default: 1, min: 0, max: 20, showIf: { field: 'own', in: ['true'] } },
    hoggetSu: { type: 'number', label: 'SU per hogget', default: 0.7, min: 0, max: 20, showIf: { field: 'own', in: ['true'] } },
    dairySu: { type: 'number', label: 'SU per dairy cow', default: 8.5, min: 0, max: 20, help: 'Beef + Lamb NZ survey ratios: 8.5 for Friesian, 6.5 for Jersey.', showIf: { field: 'own', in: ['true'] } },
    beefSu: { type: 'number', label: 'SU per beef cow', default: 5.5, min: 0, max: 20, showIf: { field: 'own', in: ['true'] } },
    youngSu: { type: 'number', label: 'SU per rising 1 year', default: 3.5, min: 0, max: 20, showIf: { field: 'own', in: ['true'] } },
    olderSu: { type: 'number', label: 'SU per rising 2 year', default: 4.5, min: 0, max: 20, showIf: { field: 'own', in: ['true'] } },
    hindSu: { type: 'number', label: 'SU per hind', default: 1.9, min: 0, max: 20, showIf: { field: 'own', in: ['true'] } },
  },
  how: [
    'Each class is multiplied by its stock unit value, then added up. One stock unit is roughly the yearly feed eaten by one breeding ewe rearing a lamb.',
    'There is no single official table and published values differ, for example 0.7 to 1.0 for a hogget. The dairy cow value follows Beef + Lamb New Zealand survey ratios. The others are common working estimates you can change.',
  ],
  sources: ['beeflamb'],
  run(v) {
    const rows = ([
      ['Breeding ewes', v.ewes, v.eweSu], ['Hoggets', v.hoggets, v.hoggetSu], ['Dairy cows', v.dairy, v.dairySu],
      ['Beef cows', v.beef, v.beefSu], ['Rising 1 year cattle', v.young, v.youngSu],
      ['Rising 2 year cattle', v.older, v.olderSu], ['Hinds', v.hinds, v.hindSu],
    ] as [string, number, number][]).map(([name, head, each]) => ({ name, head, each, su: head * each })).filter((r) => r.su > 0);
    if (rows.length === 0) throw new ToolError('Enter at least one animal with a stock unit value above zero.');
    const total = rows.reduce((t, r) => t + r.su, 0);
    const top = rows.reduce((a, b) => (b.su > a.su ? b : a));
    return {
      results: [
        { label: 'Total stock units', value: `${num(total, 1)} SU` },
        { label: 'Largest class', value: `${top.name} (${pct(top.su / total * 100, 0)})` },
        { label: 'Animals counted', value: num(rows.reduce((t, r) => t + r.head, 0)) },
      ],
      tables: [{ caption: 'Stock units by class', head: ['Class', 'Head', 'SU each', 'Total SU'], rows: rows.map((r) => [r.name, num(r.head), num(r.each), num(r.su, 1)]) }],
      charts: [{ type: 'bar', title: 'Stock units by class', labels: rows.map((r) => r.name), series: [{ name: 'Stock units', values: rows.map((r) => r.su) }], unit: 'SU' }],
    };
  },
});
