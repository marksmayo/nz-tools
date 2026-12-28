import { FREQUENCY, PER_YEAR } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, percent, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'buy-now-pay-later',
  category: 'saving-investing',
  title: 'Buy now pay later cost calculator',
  summary: 'Turn buy now pay later late fees into an equivalent yearly interest rate, and compare them with using a credit card.',
  keywords: ['buy now pay later nz', 'afterpay late fees', 'bnpl interest rate', 'laybuy zip cost'],
  inputs: {
    price: dollars('Purchase price', 200, { min: 1, max: 100_000 }),
    payments: whole('Number of payments', 4, { min: 2, max: 60, help: 'The first is paid when you buy.' }),
    every: { type: 'select', label: 'Payments are', options: FREQUENCY, default: 'fortnightly' },
    late: whole('Late fees you were charged', 1, { max: 100 }),
    fee: dollars('Each late fee', 10, { max: 500, help: 'An example. Fees differ by provider, so check your agreement.' }),
    other: dollars('Other fees', 0, { max: 1000, help: 'Account or setup fees.' }),
    card: percent('Credit card rate to compare', 20.95, { suffix: '% a year' }),
  },
  how: [
    'Paying on time with no fees costs nothing extra. Late fees look small, but you are only borrowing a little for a short time.',
    'Equivalent rate = fees / average amount owed / time owed. The first payment is made on the day, so with four fortnightly payments you owe three quarters, then half, then a quarter of the price for two weeks each.',
    'The comparison charges card interest on the same falling balance. Buy now pay later has been covered by consumer credit law since 2 September 2024, with some exemptions.',
  ],
  sources: ['fma-bnpl'],
  run({ price, payments, every, late, fee, other, card }) {
    const fees = late * fee + other;
    const dollarYears = (price * (payments - 1)) / 2 / PER_YEAR[every];
    return {
      results: [
        { label: 'Equivalent interest rate', value: `${pct((fees / dollarYears) * 100, 1)} a year` },
        { label: 'Fees paid', value: money(fees) },
        { label: 'Fees as a share of the price', value: pct((fees / price) * 100, 1) },
        { label: 'Each payment', value: money(price / payments) },
        { label: 'Total paid', value: money(price + fees) },
        { label: 'Card interest on the same payments', value: money((dollarYears * card) / 100) },
      ],
    };
  },
});
