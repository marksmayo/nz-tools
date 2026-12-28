import { fixed, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const MEALS = [['Breakfast', 0.2], ['Lunch', 0.25], ['Dinner', 0.3], ['Snacks and drinks', 0.25]] as const;

export default defineTool({
  slug: 'tramping-food',
  category: 'outdoors',
  title: 'Tramping food planner',
  summary: 'Plan how many kilojoules and how much food to carry for a tramp, with spare days, split across meals and people.',
  keywords: ['tramping food planner', 'how much food to take tramping', 'hiking food per day grams', 'kilojoules tramping'],
  inputs: {
    people: { type: 'number', label: 'People', default: 2, min: 1, max: 30, integer: true },
    days: { type: 'number', label: 'Days on the track', default: 3, min: 1, max: 30, integer: true },
    spare: { type: 'number', label: 'Spare days of food', default: 1, min: 0, max: 5, integer: true, help: 'Carry at least one in case a river or the weather holds you up.' },
    energy: { type: 'number', label: 'Energy each person needs a day', default: 13_000, min: 4000, max: 30_000, suffix: 'kJ', help: 'Estimate. Try 10,000 kJ for easy days, 13,000 for full days and 17,000 for hard or cold trips.' },
    density: { type: 'number', label: 'Energy in your food', default: 17, min: 4, max: 37, suffix: 'kJ a gram', help: 'Dried meals, pasta and oats are about 15 to 17. Nuts, chocolate and salami are 20 or more. Fresh fruit is 2 to 4.' },
  },
  how: [
    'Grams a day are the kilojoules needed divided by the kilojoules in each gram of your food. Spare days are added for everyone.',
    'Meals are split 20% breakfast, 25% lunch, 30% dinner and 25% snacks. All starting values are estimates for a healthy adult, so adjust them to your own appetite.',
  ],
  run({ people, days, spare, energy, density }) {
    const grams = energy / density;
    const all = days + spare;
    return {
      results: [
        { label: 'Total food to carry', value: `${fixed((grams * all * people) / 1000, 1)} kg` },
        { label: 'Food per person a day', value: `${num(grams, 0)} g` },
        { label: 'Food per person', value: `${fixed((grams * all) / 1000, 1)} kg` },
        { label: 'Total energy', value: `${num(energy * all * people, 0)} kJ` },
      ],
      tables: [{
        caption: 'Each day, per person', head: ['Meal', 'Energy', 'Food'],
        rows: MEALS.map(([m, share]) => [m, `${num(energy * share, 0)} kJ`, `${num(grams * share, 0)} g`]),
      }],
      notes: ['Weights leave out packaging, cooking water and gas.', 'People with diabetes, allergies or a medical condition should plan food with their health provider.'],
    };
  },
});
