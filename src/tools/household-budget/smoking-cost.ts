import { diffDays } from '../../lib/dates';
import { money, num } from '../../lib/format';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'smoking-cost',
  category: 'household-budget',
  title: 'Cost of smoking calculator',
  summary: 'See what smoking costs a week and a year, and how much you have saved and how many cigarettes you have skipped since you quit.',
  keywords: ['cost of smoking nz', 'quit smoking savings calculator', 'price of cigarettes nz', 'how much do i spend on smoking'],
  inputs: {
    perDay: { type: 'number', label: 'Cigarettes', default: 10, min: 0.1, max: 200, suffix: 'a day' },
    price: dollars('Price of a pack', 42, { min: 0.01, max: 1000, help: 'An estimate. Listed prices for packs of 20 in 2025 ran from about $36 to $51, and tax has gone up since.' }),
    size: whole('Cigarettes in a pack', 20, { min: 1, max: 100 }),
    quit: { type: 'checkbox', label: 'I have quit', default: false },
    quitDate: { type: 'date', label: 'Quit date', default: '2026-07-01', showIf: { field: 'quit', in: ['true'] } },
    today: { type: 'date', label: 'Count up to', default: 'today', help: 'Only used if you have quit.' },
  },
  how: [
    'Daily cost = cigarettes a day / pack size x price of a pack. A year is 365 days.',
    'For roll-your-own, enter the price of a pouch and how many cigarettes you get from it.',
    'Tobacco tax rises on 1 January each year with inflation, so past years cost a little less than today\'s price suggests.',
    'Free help to quit: Quitline, 0800 778 778 or text 4006.',
  ],
  sources: ['health-tobacco'],
  run({ perDay, price, size, quit, quitDate, today }) {
    const daily = (perDay / size) * price;
    const results = [
      { label: 'Cost a year', value: money(daily * 365) },
      { label: 'Cost a week', value: money(daily * 7) },
      { label: 'Cost over 10 years', value: money(daily * 3650, 0) },
    ];
    if (!quit) return { results };
    const days = diffDays(quitDate, today);
    if (days < 0) throw new ToolError('Your quit date is after the date you are counting up to.');
    return {
      results: [
        { label: 'Saved since you quit', value: money(daily * days) },
        { label: 'Days smoke-free', value: num(days) },
        { label: 'Cigarettes not smoked', value: num(perDay * days, 0) },
        ...results,
      ],
    };
  },
});
