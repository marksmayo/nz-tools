import { money } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rent-affordability',
  category: 'renting',
  title: 'How much rent can I afford?',
  summary: 'See the weekly rent that takes 30%, 35% or 40% of your take-home pay, and what is left for everything else.',
  keywords: ['how much rent can i afford nz', 'rent to income ratio', '30 percent rent rule', 'rent affordability calculator'],
  inputs: {
    income: { type: 'number', label: 'Your pay before tax', default: 70_000, min: 0, max: 5_000_000, prefix: '$', suffix: 'a year' },
    partner: { type: 'number', label: "Partner's pay before tax", default: 0, min: 0, max: 5_000_000, prefix: '$', suffix: 'a year' },
    kiwisaver: { type: 'number', label: 'KiwiSaver contribution', default: 3.5, min: 0, max: 10, suffix: '%' },
    loan: { type: 'checkbox', label: 'I have a student loan', default: false },
    costs: { type: 'number', label: 'Other weekly costs', default: 450, min: 0, max: 100_000, prefix: '$', help: 'Food, power, transport, insurance and debt. Replace this estimate with your own figure.' },
  },
  how: [
    'Take-home pay is worked out on 2026/27 tax rates with the ACC levy, KiwiSaver and any student loan taken off. Each person is taxed separately.',
    'Spending 30% of income on housing is a common rule of thumb, not a legal limit. Landlords and property managers set their own tests.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-student-loan'],
  run({ income, partner, kiwisaver, loan, costs }) {
    const ks = kiwisaver / 100;
    const net = (takeHome(income, { kiwisaver: ks, hasStudentLoan: loan }).net + takeHome(partner, { kiwisaver: ks }).net) / 52;
    const shares = [30, 35, 40];
    return {
      results: [
        ...shares.map((s) => ({ label: `Weekly rent at ${s}%`, value: money((net * s) / 100, 0) })),
        { label: 'Household take-home a week', value: money(net) },
        { label: 'Most you could pay after other costs', value: money(Math.max(0, net - costs), 0) },
      ],
      tables: [{
        caption: 'What is left each week', head: ['Rent share', 'Rent', 'Left after rent', 'Left after other costs'],
        rows: shares.map((s) => {
          const rent = (net * s) / 100;
          return [`${s}%`, money(rent), money(net - rent), money(net - rent - costs)];
        }),
      }],
    };
  },
});
