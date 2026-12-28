import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'eftpos-fees',
  category: 'business',
  title: 'Card fee and surcharge calculator',
  summary: 'Add up what card payments cost your business and find the break-even surcharge, or the small price rise that covers it.',
  keywords: ['eftpos fees nz', 'card surcharge calculator', 'merchant service fee', 'paywave surcharge nz'],
  inputs: {
    sales: { type: 'number', label: 'Total sales a month', default: 40_000, min: 1, max: 1_000_000_000, prefix: '$' },
    share: { type: 'number', label: 'Paid by cards that charge a fee', default: 70, min: 1, max: 100, suffix: '%', help: 'Contactless, credit and online cards. Inserted or swiped EFTPOS usually has no merchant fee.' },
    fee: { type: 'number', label: 'Merchant fee', default: 1.2, min: 0, max: 10, suffix: '%', help: 'An example. Your average is on your merchant statement.' },
    fixed: { type: 'number', label: 'Fee for each sale', default: 0, min: 0, max: 10, prefix: '$', help: 'Some online and terminal providers charge this as well.' },
    average: { type: 'number', label: 'Average sale', default: 35, min: 0.01, max: 1_000_000, prefix: '$' },
    terminal: { type: 'number', label: 'Terminal rental a month', default: 45, min: 0, max: 10_000, prefix: '$', help: 'An example to replace.' },
  },
  how: [
    'Card costs are the percentage fee on card sales, plus any fee per sale and terminal rental. The break-even surcharge allows for the fee you also pay on the surcharge itself.',
    'The price rise is the increase on everything you sell that brings in the same money, so every customer shares it.',
    'A surcharge should not be more than your cost of accepting the card. A law to ban most in-store surcharges on EFTPOS, Visa and Mastercard was before Parliament in early 2026. Check MBIE or the Commerce Commission for whether it is in force before you add one.',
  ],
  sources: ['mbie-payments'],
  run({ sales, share, fee, fixed, average, terminal }) {
    const card = (sales * share) / 100;
    const cost = (card * fee) / 100 + (card / average) * fixed + terminal;
    return {
      results: [
        { label: 'Card costs a month', value: money(cost) },
        { label: 'Card costs a year', value: money(cost * 12, 0) },
        { label: 'Real cost of card sales', value: pct((cost / card) * 100) },
        { label: 'Break-even card surcharge', value: pct((cost / card / (1 - fee / 100)) * 100) },
        { label: 'Price rise on everything instead', value: pct((cost / (sales - (card * fee) / 100)) * 100) },
      ],
    };
  },
});
