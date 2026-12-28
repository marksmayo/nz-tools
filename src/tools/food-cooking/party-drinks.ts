import { num, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'party-drinks',
  category: 'food-cooking',
  title: 'Party drinks calculator',
  summary: 'Estimate the beer, wine, soft drink and ice to buy for a party from the guest list, hours and how many are drinking alcohol.',
  keywords: ['how much alcohol for a party', 'how many bottles of wine for 50 guests', 'wedding drinks calculator nz', 'party drinks per person'],
  inputs: {
    guests: { type: 'number', label: 'Guests', default: 40, min: 1, max: 2_000, integer: true },
    hours: { type: 'number', label: 'Length of the party', default: 4, min: 1, max: 12, suffix: 'hours' },
    drinkers: { type: 'number', label: 'Guests drinking alcohol', default: 70, min: 0, max: 100, suffix: '%' },
    wine: { type: 'number', label: 'Share of alcohol that is wine', default: 50, min: 0, max: 100, suffix: '%' },
    bubbles: { type: 'number', label: 'Share that is bubbles', default: 10, min: 0, max: 100, suffix: '%', help: 'The rest is beer, cider or RTDs.' },
  },
  how: [
    'Alcohol is planned at one drink an hour for each drinker. A 750 ml bottle of wine or bubbles pours five 150 ml glasses, and beer is counted in 330 ml bottles or cans.',
    'Everyone, drinking or not, is allowed 300 ml of water or soft drink an hour. Ice is 500 g a guest. These are planning estimates to round to your crowd.',
    'A 330 ml beer at 5% is about 1.3 standard drinks and a 150 ml glass of wine at 12.5% about 1.5, so one drink an hour is more than most bodies can clear. Serve food and water, and plan sober rides.',
  ],
  sources: ['alcohol'],
  run({ guests, hours, drinkers, wine, bubbles }) {
    if (wine + bubbles > 100) throw new ToolError('Wine and bubbles add up to more than 100%. Lower one of them.');
    const drinks = (guests * drinkers * hours) / 100;
    const up = (n: number) => Math.ceil(Number(n.toFixed(6)));
    const bottles = up((drinks * wine) / 100 / 5);
    const beer = up((drinks * (100 - wine - bubbles)) / 100);
    return {
      results: [
        { label: 'Wine', value: plural(bottles, 'bottle') },
        { label: 'Bubbles', value: plural(up((drinks * bubbles) / 100 / 5), 'bottle') },
        { label: 'Beer, cider or RTDs', value: plural(beer, 'bottle or can', 'bottles or cans') },
        { label: 'Dozens of beer', value: num(up(beer / 12)) },
        { label: 'Water and soft drink', value: `${num(guests * hours * 0.3, 1)} L` },
        { label: 'Ice', value: `${num(up(guests * 0.5))} kg` },
      ],
      notes: ['Many shops take back unopened wine and beer, so ask before you buy. Serving minors, or selling alcohol without a licence, has legal limits: check with your council.'],
    };
  },
});
