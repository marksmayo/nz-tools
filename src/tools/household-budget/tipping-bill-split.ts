import { money } from '../../lib/format';
import { dollars, percent, whole } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'tipping-bill-split',
  category: 'household-budget',
  title: 'Restaurant bill splitter',
  summary: 'Split a restaurant bill fairly, with a public holiday surcharge, card fee and optional tip, and drinks shared only by the drinkers.',
  keywords: ['split the bill calculator', 'restaurant bill splitter nz', 'public holiday surcharge 15%', 'tipping in new zealand'],
  inputs: {
    bill: dollars('Bill before surcharges', 240, { min: 0.01, max: 1_000_000 }),
    people: whole('People', 4, { min: 1, max: 200 }),
    drinks: dollars('Alcohol included in the bill', 60, { max: 1_000_000, help: 'Use 0 to split everything evenly.' }),
    drinkers: whole('People sharing the alcohol', 3, { max: 200 }),
    holiday: percent('Public holiday surcharge', 0, { max: 50, help: 'Often 15%. The menu or a sign should say.' }),
    card: percent('Card surcharge', 0, { max: 10, help: 'Often up to about 2% for contactless or credit. Swiping or inserting an EFTPOS card usually avoids it.' }),
    tip: percent('Tip', 0, { help: 'Not expected in New Zealand. Add one only if you want to.' }),
  },
  how: [
    'Food and other items are split between everyone and alcohol between the drinkers. The holiday surcharge and tip are worked out on the menu prices, then the card fee on the total.',
    'A public holiday surcharge is legal, as long as you are told about it before you order.',
    'Shares are rounded to the nearest cent, so they can add up to a cent or two more or less than the total.',
  ],
  run({ bill, people, drinks, drinkers, holiday, card, tip }) {
    if (drinks > bill) throw new ToolError('The alcohol cannot cost more than the whole bill.');
    if (drinkers > people) throw new ToolError('There cannot be more drinkers than people.');
    if (drinks > 0 && drinkers === 0) throw new ToolError('Enter how many people share the alcohol, or set the alcohol to 0.');
    const factor = (1 + (holiday + tip) / 100) * (1 + card / 100);
    const food = ((bill - drinks) / people) * factor;
    const extra = (drinks / Math.max(1, drinkers)) * factor;
    return {
      results: [
        { label: 'Each person who had alcohol pays', value: money(food + extra) },
        { label: 'Everyone else pays', value: money(food) },
        { label: 'Total to pay', value: money(bill * factor) },
        { label: 'Surcharges and tip', value: money(bill * factor - bill) },
        { label: 'Even split', value: money((bill * factor) / people) },
      ],
    };
  },
});
