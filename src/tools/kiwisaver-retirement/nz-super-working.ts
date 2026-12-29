import { money, pct } from '../../lib/format';
import { livingField, SUPER } from '../../lib/kiwisaver-retirement';
import { accLevy, incomeTax, studentLoan } from '../../lib/tax';
import { loanField, secondary, taxOnTop } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'nz-super-working',
  category: 'kiwisaver-retirement',
  title: 'Working while on NZ Super',
  summary: 'See what you keep if you work after 65 while getting NZ Super, and the tax code each income should use.',
  keywords: ['working while on nz super', 'nz super and wages tax', 'secondary tax nz super', 'work after 65 nz'],
  inputs: {
    living: { ...livingField, help: 'For a couple, this looks at one person’s NZ Super and wages.' },
    wages: { type: 'number', label: 'Wages before tax', default: 30_000, min: 1, max: 10_000_000, prefix: '$', suffix: 'a year' },
    loan: loanField,
  },
  how: [
    'You can earn any amount and still get your full NZ Super. Both are taxable, so the wages push some of your income into higher brackets.',
    'Your bigger income uses tax code M and the smaller one a secondary code. The tool works out tax on both together at 2026/27 rates. The ACC levy applies to the wages and not to NZ Super. Student loan repayments come off both once they pass the threshold.',
    'KiwiSaver from wages is left out. After 65 you can keep contributing, but the government contribution stops and your employer does not have to pay in. Extra help such as a supplementary benefit or Community Services Card can depend on income.',
  ],
  sources: ['wi-super', 'ird-tax-rates', 'ird-acc', 'ird-tax-codes', 'ird-student-loan'],
  run({ living, wages, loan }) {
    const pension = SUPER[living].gross * 52;
    const total = pension + wages;
    const extraTax = taxOnTop(pension, wages);
    const acc = accLevy(wages);
    const sl = loan ? studentLoan(total) - studentLoan(pension) : 0;
    const kept = wages - extraTax - acc - sl;
    const { code } = secondary(total);
    const suffix = loan ? ' SL' : '';
    const wagesMain = wages > pension;
    return {
      results: [
        { label: 'Total in the hand a fortnight', value: money((total - incomeTax(total) - acc - (loan ? studentLoan(total) : 0)) / 26) },
        { label: 'Wages you keep a year', value: money(kept) },
        { label: 'Share of wages you keep', value: pct((kept / wages) * 100, 1) },
        { label: 'Total income before tax', value: money(total) },
        { label: 'Tax code for wages', value: `${wagesMain ? 'M' : code}${suffix}` },
        { label: 'Tax code for NZ Super', value: `${wagesMain ? code : 'M'}${suffix}` },
      ],
      tables: [{
        caption: 'What comes off your wages in a year',
        head: ['Item', 'Amount'],
        rows: [['Wages before tax', money(wages)], ['Extra income tax', money(extraTax)], ['ACC levy', money(acc)], ['Student loan', money(sl)], ['Wages you keep', money(kept)]],
      }],
    };
  },
});
