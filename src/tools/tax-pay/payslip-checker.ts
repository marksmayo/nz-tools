import { RATES } from '../../data/rates';
import { money, plural } from '../../lib/format';
import { accLevy, incomeTax, studentLoan } from '../../lib/tax';
import { ietc, kiwisaverField, loanField, PAYDAYS, PERIODS, SECONDARY } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

const TOLERANCE = 1;

export default defineTool({
  slug: 'payslip-checker',
  category: 'tax-pay',
  title: 'Payslip checker',
  summary: 'Check the PAYE, KiwiSaver and student loan on your payslip against what they should be for your tax code.',
  keywords: ['payslip checker nz', 'is my tax right', 'check paye on payslip', 'wrong tax on payslip nz'],
  inputs: {
    gross: { type: 'number', label: 'Pay before tax on the payslip', default: 1_500, min: 1, max: 1_000_000, prefix: '$' },
    period: { type: 'select', label: 'Paid per', options: PAYDAYS, default: 'weekly' },
    code: { type: 'select', label: 'Tax code, ignoring SL', options: { M: 'M', ME: 'ME', SB: 'SB', S: 'S', SH: 'SH', ST: 'ST', SA: 'SA' }, default: 'M' },
    paye: { type: 'number', label: 'PAYE on the payslip', default: 326.64, min: 0, max: 1_000_000, prefix: '$' },
    kiwisaver: kiwisaverField,
    ks: { type: 'number', label: 'KiwiSaver on the payslip', default: 52.5, min: 0, max: 1_000_000, prefix: '$', help: 'Your own contribution, not your employer’s.' },
    loan: loanField,
    sl: { type: 'number', label: 'Student loan on the payslip', default: 0, min: 0, max: 1_000_000, prefix: '$', showIf: { field: 'loan', in: ['true'] } },
  },
  how: [
    'PAYE is income tax plus the ACC levy. For M and ME your pay is scaled to a year, taxed through the 2026/27 brackets, then scaled back. Secondary codes use one flat rate, and the ACC levy has no yearly cap on them.',
    'Lines within $1 of the expected amount pass, because payroll systems round in different ways.',
    'A payslip with a bonus, back pay, unpaid leave, taxable allowances or a tailored tax code will not match. Payslips dated before 1 April 2026 used different rates. Ask your payroll team first if something looks wrong.',
  ],
  sources: ['ird-tax-rates', 'ird-tax-codes', 'ird-acc', 'ird-student-loan', 'ird-kiwisaver'],
  run({ gross, period, code, paye, kiwisaver, ks, loan, sl }) {
    const per = PERIODS[period];
    const annual = gross * per;
    const flat = SECONDARY.find((b) => b.code === code);
    const tax = flat ? annual * flat.rate : incomeTax(annual) - (code === 'ME' ? ietc(annual) : 0);
    const acc = flat ? annual * RATES.acc.earnersLevy : accLevy(annual);
    const owed = flat ? annual * RATES.studentLoan.rate : studentLoan(annual);
    const lines = [
      { name: 'PAYE', want: (tax + acc) / per, got: paye },
      { name: 'KiwiSaver', want: (gross * Number(kiwisaver)) / 100, got: ks },
      ...(loan ? [{ name: 'Student loan', want: owed / per, got: sl }] : []),
    ].map((l) => ({ ...l, ok: Math.abs(l.want - l.got) <= TOLERANCE + 1e-9 }));
    const wrong = lines.filter((l) => !l.ok).length;
    return {
      results: [
        { label: 'Check result', value: wrong === 0 ? 'Looks right' : `${plural(wrong, 'line')} to query` },
        ...lines.map((l) => ({ label: `Expected ${l.name === 'Student loan' ? 'student loan' : l.name}`, value: money(l.want) })),
        { label: 'Expected take-home pay', value: money(gross - lines.reduce((sum, l) => sum + l.want, 0)) },
      ],
      tables: [{
        caption: 'Line by line',
        head: ['Line', 'Payslip', 'Expected', 'Difference', 'Result'],
        rows: lines.map((l) => [l.name, money(l.got), money(l.want), money(l.got - l.want), l.ok ? 'OK' : 'Query']),
      }],
    };
  },
});
