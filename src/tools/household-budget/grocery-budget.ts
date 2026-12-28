import { money } from '../../lib/format';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

/** Shares of an average adult's food cost: 71.39 and 49.83 over (68.36 + 57.99) / 2. Under 5 is our estimate. */
const ADULT = (68.36 + 57.99) / 2;
const SHARE = { teens: 71.39 / ADULT, kids: 49.83 / ADULT, little: 0.55 };
const LEVEL = { basic: 1, moderate: 1.25, generous: 1.5 };

export default defineTool({
  slug: 'grocery-budget',
  category: 'household-budget',
  title: 'Grocery budget calculator',
  summary: 'Estimate a weekly grocery budget for your household from the number of adults, teenagers and children and how you shop.',
  keywords: ['grocery budget nz', 'average grocery bill nz', 'weekly food budget family of 4', 'how much to spend on groceries'],
  inputs: {
    adults: whole('Adults', 2, { max: 20 }),
    teens: whole('Teenagers (13 to 17)', 0, { max: 20 }),
    kids: whole('Children (5 to 12)', 2, { max: 20 }),
    little: whole('Under 5', 0, { max: 20 }),
    level: { type: 'select', label: 'How you shop', options: { basic: 'Basic: home brands, cook from scratch', moderate: 'Moderate: some extras', generous: 'Generous: convenience and treats' }, default: 'basic' },
    adult: dollars('Basic food for one adult', 90, { min: 1, max: 1000, suffix: 'a week', help: 'Our estimate. Replace it with your own figure if you know it.' }),
    other: dollars('Cleaning, toiletries, nappies and pets', 25, { max: 2000, suffix: 'a week', help: 'An estimate.' }),
  },
  how: [
    'We start with the weekly cost of basic food for one adult and scale it for each person. A teenager counts as 1.13 adults and a child as 0.79, the ratios between ages in the 2019 University of Otago food cost survey. Under 5s count as 0.55, which is our estimate.',
    'Moderate adds 25% and generous adds 50%. Those steps, and the dollar figure for an adult, are estimates rather than official numbers.',
    'Prices vary by town, shop and season, and special diets cost more. If food is short, Work and Income may give a food grant, or a local foodbank can help.',
  ],
  sources: ['otago-food'],
  run({ adults, teens, kids, little, level, adult, other }) {
    const people = adults + teens + kids + little;
    if (people === 0) throw new ToolError('Enter at least one person.');
    const food = (adults + teens * SHARE.teens + kids * SHARE.kids + little * SHARE.little) * adult * LEVEL[level];
    const week = food + other;
    return {
      results: [
        { label: 'Weekly grocery budget', value: money(week, 0) },
        { label: 'Food only', value: money(food, 0) },
        { label: 'Each month', value: money((week * 52) / 12, 0) },
        { label: 'Each year', value: money(week * 52, 0) },
        { label: 'Food per person per day', value: money(food / people / 7) },
      ],
    };
  },
});
