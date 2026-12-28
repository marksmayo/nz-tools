import { RATES } from '../../data/rates';
import { familyBoost } from '../../lib/family-benefits';
import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'familyboost',
  category: 'family-benefits',
  title: 'FamilyBoost calculator',
  summary: 'Work out your FamilyBoost refund for a quarter from your childcare fees and household income.',
  keywords: ['familyboost calculator', 'family boost ird', 'childcare rebate nz', 'ece fees tax credit'],
  inputs: {
    fees: { type: 'number', label: 'Childcare fees you paid in the quarter', default: 3000, min: 0, max: 100_000, prefix: '$', help: 'From licensed early childhood education, after 20 Hours ECE and any Childcare Subsidy.' },
    income: { type: 'number', label: 'Household income before tax in the quarter', default: 32_500, min: 0, max: 5_000_000, prefix: '$', help: 'Yours and your partner together. A yearly income divided by 4 is close enough.' },
  },
  how: [
    'FamilyBoost pays back 40% of fees up to $1,560 a quarter. It drops by 7 cents for each dollar of quarterly household income over $35,000, and stops above $57,286.',
    'You claim through myIR after each quarter with your invoices. Fees for school-age care, and optional charges your centre does not count as fees, may not qualify. Inland Revenue makes the decision.',
  ],
  sources: ['ird-familyboost'],
  run({ fees, income }) {
    const { credit, reduction, paid } = familyBoost(fees, income);
    return {
      results: [
        { label: 'Refund for the quarter', value: money(paid) },
        { label: 'About each week', value: money(paid / 13) },
        { label: 'Before the income reduction', value: money(credit) },
        { label: 'Reduction for income', value: money(Math.min(reduction, credit)) },
        { label: 'Your fees after the refund', value: money(fees - paid) },
        { label: 'Share of fees refunded', value: pct(fees === 0 ? 0 : (paid / fees) * 100, 1) },
      ],
      notes: income > RATES.familyBoost.incomeCap ? ['Your income is over the limit of $57,286 for the quarter, so nothing is payable.'] : [],
      charts: [{
        type: 'bar', title: 'Refund by yearly household income', labels: ['$100k', '$140k', '$160k', '$180k', '$200k', '$220k', '$240k'], format: 'money',
        series: [{ name: 'Refund a quarter', values: [100, 140, 160, 180, 200, 220, 240].map((k) => familyBoost(fees, k * 250).paid) }],
      }],
    };
  },
});
