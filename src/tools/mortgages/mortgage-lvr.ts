import { RATES } from '../../data/rates';
import { money, pct } from '../../lib/format';
import { dollars } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-lvr',
  category: 'mortgages',
  title: 'LVR calculator (loan to value ratio)',
  summary: 'Work out your loan to value ratio, your equity, and how much more deposit or growth gets you to 80% LVR.',
  keywords: ['lvr calculator nz', 'loan to value ratio', '20% deposit calculator', 'home equity percentage'],
  inputs: {
    value: dollars('Property value or price', 800_000, { min: 1, help: 'Banks use the purchase price or a registered valuation, not always the council valuation.' }),
    loan: dollars('Loans secured on it', 680_000),
    use: { type: 'select', label: 'Property is', options: { owner: 'A home to live in', investor: 'A rental' }, default: 'owner' },
  },
  how: [
    'LVR is the loan divided by the property value. The part you own outright is your equity or deposit.',
    'The Reserve Bank restricts how much banks can lend above 80% LVR to owner-occupiers and above 70% LVR to investors. Above those lines you may pay a higher rate or a low equity margin, or need an exemption such as a new build.',
  ],
  sources: ['rbnz-lending'],
  run({ value, loan, use }) {
    const limit = use === 'owner' ? RATES.lending.ownerLvr : RATES.lending.investorLvr;
    const target = pct(limit * 100);
    return {
      results: [
        { label: 'Your LVR', value: pct((loan / value) * 100, 1) },
        { label: 'Your equity', value: money(value - loan, 0) },
        { label: `Largest loan at ${target} LVR`, value: money(value * limit, 0) },
        { label: `Extra deposit to reach ${target}`, value: money(Math.max(0, loan - value * limit), 0) },
        { label: `Value needed for ${target} with this loan`, value: money(loan / limit, 0) },
      ],
    };
  },
});
