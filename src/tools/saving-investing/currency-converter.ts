import { fixed, money, num, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

const CURRENCIES = {
  AUD: 'Australian dollar', USD: 'US dollar', GBP: 'British pound', EUR: 'Euro', JPY: 'Japanese yen', CNY: 'Chinese yuan',
  FJD: 'Fiji dollar', WST: 'Samoan tālā', TOP: "Tongan pa'anga", INR: 'Indian rupee', PHP: 'Philippine peso',
} as const;
/** Rough size only, to catch a rate left over from another currency. Never shown. */
const TYPICAL = { AUD: 0.9, USD: 0.6, GBP: 0.45, EUR: 0.52, JPY: 90, CNY: 4.2, FJD: 1.35, WST: 1.6, TOP: 1.4, INR: 52, PHP: 34 };

export default defineTool({
  slug: 'currency-converter',
  category: 'saving-investing',
  title: 'NZD currency converter with bank margin',
  summary: 'Convert New Zealand dollars at a rate you enter and see what the bank or money changer margin and fees really cost you.',
  keywords: ['nzd currency converter', 'nzd to aud', 'exchange rate margin', 'foreign exchange fees nz', 'send money overseas nz'],
  inputs: {
    direction: { type: 'select', label: 'I am changing', options: { from: 'NZ dollars into foreign money', to: 'Foreign money into NZ dollars' }, default: 'from' },
    currency: { type: 'select', label: 'Foreign currency', options: CURRENCIES, default: 'AUD' },
    amount: { type: 'number', label: 'Amount to change', default: 1000, min: 0.01, max: 100_000_000, help: 'In the currency you are changing from.' },
    rate: { type: 'number', label: 'Market rate: one NZ dollar buys', default: 0.85, min: 0.0001, max: 100_000, help: 'An example, not a live rate. Look up today’s mid-market rate and enter it here.' },
    margin: percent('Margin taken by the provider', 3, { max: 50, help: 'How far their rate is below the market rate. Estimate: compare the rate they offer you.' }),
    fee: dollars('Fixed fee', 0, { max: 10_000, suffix: 'NZ' }),
  },
  how: [
    'Many providers advertise no fees but give you a rate a few percent worse than the market. This shows that margin in dollars.',
    'Changing NZ dollars: the fee comes off first, then the rest converts at the market rate less the margin. Changing into NZ dollars: the amount converts, then the margin and fee come off.',
    'This tool does not look up rates. Exchange rates change all the time.',
  ],
  run({ direction, currency, amount, rate, margin, fee }) {
    const off = rate / TYPICAL[currency];
    if (off < 0.25 || off > 4) throw new ToolError(`One NZ dollar buys far ${off > 1 ? 'less' : 'more'} than ${num(rate, 4)} ${currency}. Look up today’s rate and enter it.`);
    const nzd = direction === 'from' ? amount : amount / rate;
    const keep = 1 - margin / 100;
    const left = direction === 'from' ? (nzd - fee) * keep : nzd * keep - fee;
    if (left <= 0) throw new ToolError('The fee is more than the amount you are changing.');
    const show = (n: number) => (direction === 'from' ? `${currency} ${fixed(n * rate)}` : money(n));
    return {
      results: [
        { label: 'You get', value: show(left) },
        { label: 'At the market rate with no costs', value: show(nzd) },
        { label: 'Margin and fees cost you', value: money(nzd - left) },
        { label: 'Cost as a share of the amount', value: pct(((nzd - left) / nzd) * 100) },
        { label: 'Rate you really get', value: `1 NZD = ${num(direction === 'from' ? (left * rate) / nzd : amount / left, 4)} ${currency}` },
      ],
    };
  },
});
