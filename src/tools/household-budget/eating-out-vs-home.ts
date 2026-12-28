import { money } from '../../lib/format';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'eating-out-vs-home',
  category: 'household-budget',
  title: 'Takeaways vs cooking at home',
  summary: 'See what takeaway nights cost your household a year, delivery included, and what you would save by cooking just one more night.',
  keywords: ['cost of takeaways nz', 'takeaways vs cooking', 'uber eats cost calculator', 'eating out budget'],
  inputs: {
    nights: whole('Takeaway nights', 2, { min: 1, max: 21, suffix: 'a week' }),
    people: whole('People eating', 4, { min: 1, max: 30 }),
    meal: dollars('Takeaway cost per person', 18, { min: 0.01, max: 1000, help: 'An estimate.' }),
    delivery: dollars('Delivery and service fees', 0, { max: 200, suffix: 'an order' }),
    home: dollars('Home-cooked cost per person', 6, { max: 1000, help: 'An estimate for a basic dinner.' }),
  },
  how: [
    'Takeaway cost = nights x (people x price each + delivery) x 52. The home figure is the same dinners cooked yourself.',
    'Delivery apps often charge more for each dish as well as fees, so compare the app price with ordering direct.',
    'Your time, power and washing up are not counted.',
  ],
  run({ nights, people, meal, delivery, home }) {
    const out = people * meal + delivery;
    const cook = people * home;
    return {
      results: [
        { label: 'Takeaways cost a year', value: money(out * nights * 52) },
        { label: 'Same dinners at home', value: money(cook * nights * 52) },
        { label: 'Saving if you always cooked', value: money((out - cook) * nights * 52) },
        { label: 'Saving from one less a week', value: money((out - cook) * 52) },
        { label: 'One takeaway night', value: money(out) },
      ],
    };
  },
});
