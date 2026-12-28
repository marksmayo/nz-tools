import { money, pct } from '../../lib/format';
import { IETC, ietc, loanField, SECONDARY, secondary } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'tax-code-finder',
  category: 'tax-pay',
  title: 'Tax code finder',
  summary: 'Answer a few simple questions to find your tax code: M, ME, SB, S, SH, ST or SA, with SL for a student loan.',
  keywords: ['tax code nz', 'what is my tax code', 'ir330 tax code', 'm or me tax code', 'student loan tax code'],
  inputs: {
    kind: { type: 'select', label: 'This income is from', options: { main: 'My only job, or the one that pays most', second: 'A second job or other extra pay', contract: 'Contract work with tax withheld' }, default: 'main' },
    income: { type: 'number', label: 'Total income for the year from all sources', default: 60_000, min: 0, max: 10_000_000, prefix: '$', help: 'Your best estimate, before tax. Include the job you need the code for.' },
    support: { type: 'checkbox', label: 'I or my partner get Working for Families, or I get a main benefit, NZ Super or a veteran’s pension', default: false, showIf: { field: 'kind', in: ['main'] } },
    resident: { type: 'checkbox', label: 'I am a New Zealand tax resident', default: true, showIf: { field: 'kind', in: ['main'] } },
    loan: { ...loanField, showIf: { field: 'kind', in: ['main', 'second'] } },
  },
  how: [
    'Your highest-paying job uses M. ME is M with the independent earner tax credit built in, for tax residents earning $24,000 to $70,000 who do not get Working for Families, a main benefit or NZ Super.',
    'Any second job uses a flat-rate code chosen by your total income. Add SL if you have a student loan.',
    'Special cases are left out: casual farm workers (CAE), election day workers (EDW), recognised seasonal workers (NSW), non-notified codes and tailored tax codes. Your employer needs an IR330 form with the code, or an IR330C for contract work.',
  ],
  sources: ['ird-tax-codes', 'ird-ietc', 'budget-ietc', 'ird-schedular'],
  run({ kind, income, support, resident, loan }) {
    const suffix = loan ? ' SL' : '';
    const band = secondary(income);
    const me = ietc(income) > 0 && resident && !support;
    const answer = {
      main: me
        ? { code: `ME${suffix}`, how: 'Through the tax brackets, less the independent earner tax credit' }
        : { code: `M${suffix}`, how: 'Through the tax brackets' },
      second: { code: `${band.code}${suffix}`, how: `${pct(band.rate * 100)} of every dollar, plus the ACC levy` },
      contract: { code: 'WT', how: 'At the withholding rate on your IR330C form' },
    }[kind];
    return {
      results: [
        { label: 'Your tax code', value: answer.code },
        { label: 'How this pay is taxed', value: answer.how },
      ],
      tables: [{
        caption: 'Main tax codes',
        head: ['Code', 'Used for'],
        rows: [
          ['M', 'Main job'],
          ['ME', `Main job, total income ${money(IETC.from, 0)} to ${money(IETC.to, 0)}, no Working for Families, benefit or NZ Super`],
          ...SECONDARY.map((b, i) => [b.code, `Second job, total income ${i === 0 ? 'up to' : 'over'} ${money(SECONDARY[Math.max(0, i - 1)].upTo, 0)}`]),
          ['WT', 'Contract work where tax is withheld'],
        ],
      }],
      notes: kind === 'contract' ? ['There is no student loan version of WT. Any student loan repayment on contract income is worked out from your tax return.'] : [],
    };
  },
});
