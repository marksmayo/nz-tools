import { ceil } from '../../lib/farm-garden';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'grazing-rotation',
  category: 'farm-garden',
  title: 'Grazing rotation length',
  summary: 'Work out your grazing round in days, how long each paddock rests, and whether that suits the ryegrass leaf stage you want.',
  keywords: ['grazing rotation calculator', 'rotation length days', 'three leaf stage ryegrass', 'paddocks needed for rotational grazing'],
  inputs: {
    paddocks: { type: 'number', label: 'Paddocks in the round', default: 24, min: 2, max: 1000, integer: true },
    days: { type: 'number', label: 'Days in each paddock', default: 1, min: 0.25, max: 60, suffix: 'days' },
    area: { type: 'number', label: 'Average paddock size', default: 3, min: 0.01, max: 1000, suffix: 'ha' },
    leafDays: { type: 'number', label: 'Days to grow one ryegrass leaf', default: 9, min: 4, max: 60, suffix: 'days', help: 'An estimate to replace. Often around a week in spring and several weeks in winter.' },
    leaves: { type: 'number', label: 'Leaves wanted at grazing', default: 2.5, min: 1, max: 3, suffix: 'leaves' },
  },
  how: [
    'The round is paddocks times the days spent in each. Rest is the round less the days grazed.',
    'Ryegrass is usually grazed between the 2 and 3 leaf stages, so the rest you need is the leaves wanted times the days each leaf takes to grow. Count leaves in your own paddocks to get the leaf rate.',
  ],
  run({ paddocks, days, area, leafDays, leaves }) {
    const rest = (paddocks - 1) * days;
    const need = leafDays * leaves;
    return {
      results: [
        { label: 'Rotation length', value: `${num(paddocks * days, 1)} days` },
        { label: 'Rest between grazings', value: `${num(rest, 1)} days` },
        { label: 'Rest needed', value: `${num(need, 1)} days` },
        { label: 'Leaves grown in that rest', value: num(rest / leafDays, 1) },
        { label: 'Paddocks needed', value: num(ceil(need / days) + 1) },
        { label: 'Area grazed per day', value: `${num(area / days)} ha` },
      ],
      notes: [rest >= need
        ? 'Your rest period is long enough for the leaf stage you chose. Past three leaves, the oldest leaf starts to die and quality drops.'
        : 'Your rest period is shorter than the leaf stage needs. Slow the round, add paddocks or feed supplement.'],
    };
  },
});
