import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'lamb-schedule',
  category: 'farm-garden',
  title: 'Lamb and beef carcass value',
  summary: 'Estimate your works cheque from liveweight, dressing-out percentage and schedule, and compare it with a store price.',
  keywords: ['lamb schedule calculator', 'carcass weight calculator', 'beef schedule nz', 'dressing out percentage', 'store or prime'],
  inputs: {
    head: { type: 'number', label: 'Animals', default: 200, min: 1, max: 100_000, integer: true },
    live: { type: 'number', label: 'Average liveweight', default: 42, min: 5, max: 1500, suffix: 'kg' },
    yieldPct: { type: 'number', label: 'Dressing-out percentage', default: 42, min: 20, max: 75, suffix: '%', help: 'An estimate to replace. Lambs are often in the low 40s and prime steers in the low 50s.' },
    schedule: { type: 'number', label: 'Schedule price', default: 10.67, min: 0, max: 50, prefix: '$', suffix: 'per kg carcass', help: 'Beef + Lamb NZ’s 2026-27 season forecasts were $10.67 for lamb and $8.13 for all beef. Use this week’s schedule.' },
    pelt: { type: 'number', label: 'Pelt, wool or hide', default: 0, min: 0, max: 500, prefix: '$', suffix: 'a head' },
    costs: { type: 'number', label: 'Levies, cartage and killing charges', default: 6, min: 0, max: 1000, prefix: '$', suffix: 'a head', help: 'An estimate to replace.' },
    store: { type: 'number', label: 'Store price offered', default: 4, min: 0, max: 50, prefix: '$', suffix: 'per kg liveweight', help: 'An estimate to replace with an actual quote.' },
  },
  how: [
    'Carcass weight is liveweight times the dressing-out percentage. Multiply by the schedule, add the pelt or hide, then take off charges per head.',
    'The break-even store price is the net works value divided by liveweight. Real cheques depend on grade, fat depth, time off feed and supply premiums.',
  ],
  sources: ['beeflamb-outlook'],
  run({ head, live, yieldPct, schedule, pelt, costs, store }) {
    const carcass = live * yieldPct / 100;
    const net = carcass * schedule + pelt - costs;
    const diff = net - store * live;
    return {
      results: [
        { label: 'Net value per head', value: money(net) },
        { label: 'Carcass weight', value: `${num(carcass, 1)} kg` },
        { label: 'Net value of the mob', value: money(net * head, 0) },
        { label: 'Break-even store price', value: `${money(net / live)} per kg` },
        { label: 'Better option', value: diff >= 0 ? `Works, by ${money(diff)} a head` : `Store, by ${money(-diff)} a head` },
      ],
    };
  },
});
