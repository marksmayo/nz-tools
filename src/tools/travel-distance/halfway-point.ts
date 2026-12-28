import { town, TOWN_OPTIONS, TOWNS } from '../../data/towns';
import { hm } from '../../lib/format';
import { FERRY_NOTE, kmText, requireDifferent, ROAD_NOTE, route, routesFrom } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'halfway-point',
  category: 'travel-distance',
  title: 'Meet halfway calculator',
  summary: 'Find the fairest town to meet between two New Zealand towns, with the drive for each person and other good options.',
  keywords: ['meet halfway nz', 'halfway between auckland and wellington', 'midpoint between two towns', 'where to meet in the middle'],
  inputs: {
    from: { type: 'select', label: 'First person', options: TOWN_OPTIONS, default: 'auckland' },
    to: { type: 'select', label: 'Second person', options: TOWN_OPTIONS, default: 'wellington' },
  },
  how: [
    'For every other town on our list, the tool finds the drive for each person and looks at the longer of the two. The town where that longer drive is shortest is the fairest place to meet, as long as it adds no more than a quarter to the direct trip.',
    'Only the 33 larger towns on our list are compared. If none of them fits, the tool shows half of the direct trip instead. Trips across Cook Strait count the sailing and check-in as part of the journey.',
  ],
  sources: ['tourism-nz-distances'],
  run({ from, to }) {
    requireDifferent(from, to);
    const a = routesFrom(from);
    const b = routesFrom(to);
    const direct = route(from, to);
    const options = TOWNS.filter((t) => t.id !== from && t.id !== to)
      .map((t) => ({ name: t.name, a: a.get(t.id)!, b: b.get(t.id)! }))
      .map((o) => ({ ...o, worst: Math.max(o.a.total, o.b.total) }))
      .sort((x, y) => x.worst - y.worst || x.a.total + x.b.total - y.a.total - y.b.total);
    const best = options.find((o) => o.worst < direct.total && o.a.total + o.b.total <= direct.total * 1.25);
    return {
      results: [
        { label: 'Best town to meet', value: best ? best.name : 'No listed town in between' },
        { label: 'First person travels', value: best ? `${hm(best.a.total)}, ${kmText(best.a.km)}` : hm(direct.total / 2) },
        { label: 'Second person travels', value: best ? `${hm(best.b.total)}, ${kmText(best.b.km)}` : hm(direct.total / 2) },
        { label: 'Direct trip', value: `${hm(direct.total)}, ${kmText(direct.km)}` },
        { label: 'Midpoint by road', value: `${kmText(direct.km / 2)} from ${town(from).name}` },
      ],
      tables: [{
        caption: 'Other options', head: ['Town', `From ${town(from).name}`, `From ${town(to).name}`, 'Difference'],
        rows: options.slice(0, 6).map((o) => [o.name, hm(o.a.total), hm(o.b.total), hm(Math.abs(o.a.total - o.b.total))]),
      }],
      notes: direct.ferries ? [ROAD_NOTE, FERRY_NOTE] : [ROAD_NOTE],
    };
  },
});
