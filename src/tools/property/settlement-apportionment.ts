import { addDays, diffDays, month, shortDate, year, ymd } from '../../lib/dates';
import { money, plural } from '../../lib/format';
import { dollars } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'settlement-apportionment',
  category: 'property',
  title: 'Settlement day rates apportionment',
  summary: 'Work out how council rates are split between seller and buyer by days when a house settles part way through the year.',
  keywords: ['settlement statement nz', 'rates apportionment', 'who pays rates when house sold', 'settlement day rates'],
  inputs: {
    settle: { type: 'date', label: 'Settlement date', default: 'today' },
    rates: dollars('Council rates for the full year', 3_900),
    paid: dollars('Rates the seller has paid for this rating year', 1_950, { help: 'Add up the instalments paid since 1 July.' }),
    other: dollars('Body corporate levy for the same year', 0, { help: 'Use 0 if there is none, or if it runs on different dates.' }),
    otherPaid: dollars('Body corporate levy already paid', 0),
  },
  how: [
    'The rating year runs from 1 July to 30 June. The seller covers the days before settlement, and the buyer covers settlement day onwards.',
    'If the seller has paid more than their share, the buyer refunds the difference on top of the purchase price. If they have paid less, the amount comes off what the buyer pays.',
    'Lawyers prepare the actual settlement statement and may count settlement day differently or include water rates. Use this to check it.',
  ],
  run({ settle, rates, paid, other, otherPaid }) {
    const start = ymd(year(settle) - (month(settle) < 7 ? 1 : 0), 7, 1);
    const next = ymd(year(start) + 1, 7, 1);
    const total = diffDays(start, next);
    const sellerDays = diffDays(start, settle);
    const annual = rates + other;
    const seller = (annual * sellerDays) / total;
    const adjust = paid + otherPaid - seller;
    return {
      results: [
        { label: 'Adjustment', value: `${money(Math.abs(adjust))} ${adjust >= 0 ? 'from buyer to seller' : 'from seller to buyer'}` },
        { label: 'Seller’s share', value: `${money(seller)} for ${plural(sellerDays, 'day')}` },
        { label: 'Buyer’s share', value: `${money(annual - seller)} for ${plural(total - sellerDays, 'day')}` },
        { label: 'Cost per day', value: money(annual / total) },
        { label: 'Rating year', value: `${shortDate(start)} to ${shortDate(addDays(next, -1))}` },
      ],
    };
  },
});
