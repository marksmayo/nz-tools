import { money } from '../../lib/format';
import { livingField, SUPER } from '../../lib/kiwisaver-retirement';
import { SECONDARY } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'nz-super-amount',
  category: 'kiwisaver-retirement',
  title: 'NZ Super payment calculator',
  summary: 'See how much NZ Super pays each fortnight and year after tax, for singles and couples, from 1 April 2026.',
  keywords: ['nz super rates 2026', 'how much is nz super', 'superannuation fortnightly payment', 'nz super couple rate'],
  inputs: {
    living: livingField,
    code: { type: 'select', label: 'Tax code for NZ Super', options: {
      M: 'M, NZ Super is my main income', SB: 'SB (10.5%)', S: 'S (17.5%)', SH: 'SH (30%)', ST: 'ST (33%)', SA: 'SA (39%)',
    }, default: 'M', help: 'Use a secondary code if another income is your main one.' },
  },
  how: [
    'These are the standard rates from 1 April 2026 to 31 March 2027. Payments are made every second Tuesday. Rates are reviewed each April.',
    'On code M the figures are the published after-tax rates. On other codes the flat rate is taken off the published weekly amount before tax, so payments may differ by a few cents.',
    'NZ Super is not means tested. An overseas pension is usually taken off, and couples who included a partner under 65 before November 2020 have different rates. No ACC levy comes off. Work and Income can confirm your rate.',
  ],
  sources: ['wi-super', 'ird-tax-codes'],
  run({ living, code }) {
    const s = SUPER[living];
    const band = SECONDARY.find((b) => b.code === code);
    const each = (k: keyof typeof SUPER) => (band ? SUPER[k].gross * 2 * (1 - band.rate) : SUPER[k].net);
    const pay = each(living);
    const rows = Object.entries(SUPER) as [keyof typeof SUPER, (typeof SUPER)[keyof typeof SUPER]][];
    return {
      results: [
        { label: 'Each person gets a fortnight', value: money(pay) },
        { label: 'Each person gets a week', value: money(pay / 2) },
        { label: 'Each person gets a year', value: money(pay * 26) },
        { label: 'Household total a fortnight', value: money(pay * s.people) },
        { label: 'Before tax a fortnight, each', value: money(s.gross * 2) },
      ],
      tables: [{
        caption: 'All living situations on this tax code',
        head: ['Situation', 'Each, a fortnight', 'Household, a year'],
        rows: rows.map(([k, r]) => [r.name, money(each(k)), money(each(k) * r.people * 26)]),
      }],
    };
  },
});
