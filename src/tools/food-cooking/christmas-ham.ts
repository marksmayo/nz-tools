import { clock, minutes } from '../../lib/dates';
import { weight } from '../../lib/food-cooking';
import { hm, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const CUT = { bone: 'Bone in', boneless: 'Boneless' } as const;

export default defineTool({
  slug: 'christmas-ham',
  category: 'food-cooking',
  title: 'Christmas ham and glaze calculator',
  summary: 'Find the size of ham to buy for your Christmas crowd, how much glaze to make and when to put it in the oven.',
  keywords: ['christmas ham size per person', 'how big a ham for 20 people', 'glazed ham cooking time nz', 'ham glaze quantity'],
  inputs: {
    people: { type: 'number', label: 'People at the meal', default: 12, min: 2, max: 200, integer: true },
    leftovers: { type: 'number', label: 'Extra serves for leftovers', default: 6, min: 0, max: 200, integer: true },
    cut: { type: 'select', label: 'Ham', options: CUT, default: 'bone' },
    portion: { type: 'number', label: 'Meat per serve', default: 200, min: 50, max: 500, suffix: 'g', help: 'Estimate of cooked meat for a main meal. Use 120 g if there are other meats.' },
    serve: { type: 'time', label: 'Serve at', default: '13:00' },
  },
  how: [
    'The meat you need is the serves times the portion. A bone-in ham is about 70% meat once the bone, skin and fat are gone, and a boneless one about 95%. Those yields are estimates.',
    'Most hams sold in New Zealand are already cooked, so you are heating and glazing. Allow 20 minutes per kg at 160°C, with the glaze on for the last 40 minutes, then rest for 20 minutes. If the label says raw or uncooked, follow its instructions instead.',
    'Glaze is based on about 60 ml (1/4 cup) per kg of ham.',
    'New Zealand Food Safety says to keep leftovers chilled and use them promptly. See the leftovers tool for the 2 hour rule.',
  ],
  sources: ['mpi'],
  run({ people, leftovers, cut, portion, serve }) {
    const grams = ((people + leftovers) * portion) / (cut === 'bone' ? 0.7 : 0.95);
    // Round up to the next half kilogram, the way hams are sold.
    const kg = Math.ceil(grams / 500) / 2;
    const mins = Math.max(60, kg * 20);
    const out = minutes(serve) - 20;
    return {
      results: [
        { label: 'Ham to buy', value: `${num(kg)} kg` },
        { label: 'Glaze to make', value: `${num(kg * 60)} ml` },
        { label: 'Oven time at 160°C', value: hm(mins) },
        { label: 'Put it in at', value: clock(out - mins) },
        { label: 'Glaze it at', value: clock(out - 40) },
        { label: 'Meat needed', value: weight((people + leftovers) * portion) },
      ],
      notes: kg > 10 ? ['Hams rarely come bigger than about 10 kg. Buy two smaller ones and heat them separately.'] : [],
    };
  },
});
