import { money } from '../../lib/format';
import { cheaper } from '../../lib/household-budget';
import { dollars } from '../../lib/saving-investing';
import { defineTool, type NumberField } from '../../lib/types';

const years = (label: string, value: number, help: string): NumberField =>
  ({ type: 'number', label, default: value, min: 0.5, max: 50, suffix: 'years', help });

export default defineTool({
  slug: 'appliance-buy-or-repair',
  category: 'household-budget',
  title: 'Repair or replace calculator',
  summary: 'Compare the cost per year of repairing an appliance with buying a new one, and find the most a repair is worth paying for.',
  keywords: ['repair or replace appliance', 'is it worth fixing', 'washing machine repair cost nz', 'fridge repair or replace'],
  inputs: {
    repair: dollars('Cost of the repair', 280, { max: 100_000 }),
    repairYears: years('It should last after repair', 4, 'Ask the repairer. This is the guess that matters most.'),
    repairRun: dollars('Power and water for the old one', 90, { max: 10_000, suffix: 'a year', help: 'Leave both running costs at 0 if you do not know them.' }),
    replace: dollars('Price of a new one', 1100, { min: 1, max: 100_000, help: 'Include delivery and taking the old one away.' }),
    replaceYears: years('A new one should last', 10, 'About 8 to 12 years is a common estimate for whiteware.'),
    replaceRun: dollars('Power and water for the new one', 60, { max: 10_000, suffix: 'a year' }),
  },
  how: [
    'Cost per year = price / years of use + running costs. The lower figure is better value.',
    'The break-even is the repair price that makes the two equal. If the quote is above it, replacing wins.',
    'Check your rights first. Under the Consumer Guarantees Act a shop must put right a fault if the product did not last a reasonable time, even after the manufacturer\'s warranty has ended.',
  ],
  run({ repair, repairYears, repairRun, replace, replaceYears, replaceRun }) {
    const old = repair / repairYears + repairRun;
    const fresh = replace / replaceYears + replaceRun;
    return {
      results: [
        { label: 'Better value', value: cheaper(old, fresh, 'Repair it', 'Replace it') },
        { label: 'Repair costs', value: `${money(old)} a year` },
        { label: 'Replacing costs', value: `${money(fresh)} a year` },
        { label: 'Most a repair is worth', value: money(Math.max(0, (fresh - repairRun) * repairYears)) },
      ],
    };
  },
});
