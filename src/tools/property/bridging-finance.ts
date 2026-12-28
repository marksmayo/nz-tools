import { money, pct } from '../../lib/format';
import { dollars, percent, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'bridging-finance',
  category: 'property',
  title: 'Bridging loan cost calculator',
  summary: 'Buying before you sell? Work out the interest while you own two homes and the mortgage you will be left with.',
  keywords: ['bridging finance nz', 'bridging loan calculator', 'buy before you sell', 'cost of owning two houses'],
  inputs: {
    owing: dollars('Mortgage on your current home', 300_000),
    buying: dollars('Price of the new home', 950_000, { min: 1 }),
    cash: dollars('Cash you can put in', 50_000),
    sale: dollars('Likely sale price of your current home', 780_000, { min: 1 }),
    selling: percent('Selling costs', 3, { max: 20 }),
    rate: yearlyRate('Bridging rate', 7, { help: 'An estimate to replace. Bridging loans are usually on a floating rate or higher.' }),
    months: { type: 'number', label: 'Months until your old home settles', default: 4, min: 1, max: 24, integer: true, suffix: 'months' },
    fees: dollars('Bank and legal fees', 1_000),
    capitalise: { type: 'checkbox', label: 'Add the interest to the loan instead of paying it monthly', default: true },
  },
  how: [
    'Peak debt is your current mortgage plus the new home, less your cash. You pay interest on all of it until the old home settles, then the sale money, after selling costs, pays most of it off.',
    'If interest is added to the loan it compounds each month, which costs slightly more. The slow-sale result adds three months, so you can see the risk of the house not selling on time.',
    'Banks differ on closed bridging, where your sale is already unconditional, and open bridging, where it is not. Open bridging is harder to get and riskier.',
  ],
  run({ owing, buying, cash, sale, selling, rate, months, fees, capitalise }) {
    const peak = owing + buying - cash;
    if (peak <= 0) throw new ToolError('Your cash covers the new home and your mortgage, so you do not need a bridging loan.');
    const r = rate / 1200;
    const interest = (m: number) => (capitalise ? peak * ((1 + r) ** m - 1) : peak * r * m);
    const added = capitalise ? interest(months) : 0;
    const left = peak + added + fees - sale * (1 - selling / 100);
    return {
      results: [
        { label: 'Interest while you own both', value: money(interest(months), 0) },
        { label: 'Peak debt', value: money(peak, 0) },
        { label: left >= 0 ? 'Mortgage after your old home sells' : 'Cash left after your old home sells', value: money(Math.abs(left), 0) },
        { label: 'Interest if the sale takes 3 months longer', value: money(interest(months + 3), 0) },
        { label: 'Peak debt compared with both homes', value: pct((peak / (buying + sale)) * 100, 1) },
      ],
    };
  },
});
