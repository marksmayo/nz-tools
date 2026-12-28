import { money, num } from '../../lib/format';
import { dollars, span, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'emergency-fund',
  category: 'saving-investing',
  title: 'Emergency fund calculator',
  summary: 'Work out how big your emergency fund should be, how many months your savings would last and how long the rest will take.',
  keywords: ['emergency fund calculator nz', 'how much emergency savings', 'rainy day fund', 'three months expenses'],
  inputs: {
    housing: dollars('Rent or mortgage', 600, { suffix: 'a week' }),
    food: dollars('Food and household', 250, { suffix: 'a week' }),
    bills: dollars('Power, water, phone and insurance', 150, { suffix: 'a week' }),
    transport: dollars('Transport', 100, { suffix: 'a week' }),
    other: dollars('Other must-pay costs', 50, { suffix: 'a week', help: 'Loan repayments, childcare, medicine. Leave out anything you would stop if your pay did.' }),
    months: whole('Months of cover you want', 3, { min: 1, max: 24, suffix: 'months' }),
    saved: dollars('Saved so far', 2000),
    saving: dollars('You can save', 100, { suffix: 'a week' }),
  },
  how: [
    'Add up what your household must spend each week and turn it into a monthly figure (x 52 / 12). Multiply by the months of cover you want.',
    'Three months of costs is a common target. Aim higher if you are self-employed, have one income or have dependants.',
    'Interest on the fund is ignored, and so is any sick leave, ACC, insurance or benefit you might get.',
  ],
  run({ housing, food, bills, transport, other, months, saved, saving }) {
    const weekly = housing + food + bills + transport + other;
    const monthly = (weekly * 52) / 12;
    const target = monthly * months;
    const gap = Math.max(0, target - saved);
    const time = gap === 0 ? 'Already there' : saving === 0 ? 'Not until you start saving' : span((gap / saving) * (12 / 52));
    return {
      results: [
        { label: 'Emergency fund target', value: money(target, 0) },
        { label: 'Your savings would last', value: weekly === 0 ? 'No costs entered' : `${num(saved / monthly, 1)} months` },
        { label: 'Still to save', value: money(gap, 0) },
        { label: 'Time to build it', value: time },
      ],
      tables: [{
        caption: 'What different amounts of cover need', head: ['Cover', 'Fund'],
        rows: [1, 3, 6, 12].map((m) => [span(m), money(monthly * m, 0)]),
      }],
    };
  },
});
