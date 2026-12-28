import { RATES } from '../../data/rates';
import { futureValue } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { ageField, balanceField, govtContribution, inflationField, periodRate, returnField, yearLabels } from '../../lib/kiwisaver-retirement';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-self-employed',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver for the self-employed',
  summary: 'Work out what to pay into KiwiSaver when you have no employer, to get the government contribution and build a balance.',
  keywords: ['kiwisaver self employed', 'kiwisaver voluntary contributions', 'sole trader kiwisaver', 'contractor kiwisaver nz'],
  inputs: {
    age: ageField, balance: balanceField,
    income: { type: 'number', label: 'Taxable income after expenses', default: 70_000, min: 0, max: 100_000_000, prefix: '$', suffix: 'a year' },
    weekly: { type: 'number', label: 'You put in', default: 50, min: 0, max: 100_000, prefix: '$', suffix: 'a week' },
    ret: returnField, inflation: inflationField,
  },
  how: [
    'If you are self-employed, nobody puts money in for you and you can choose how much and when to pay. Putting in $1,042.86 between 1 July and 30 June gets the full government contribution of $260.72, if your taxable income is $180,000 or less.',
    'The projection adds your weekly amount and the yearly government contribution, and grows both at the return you choose. If you also have a job with PAYE, or pay yourself a salary from a company, employer contributions may apply as well.',
  ],
  sources: ['ird-kiwisaver', 'ird-kiwisaver-government', 'fma-kiwisaver-projections'],
  run({ age, balance, income, weekly, ret, inflation }) {
    const years = 65 - age;
    const own = weekly * 52;
    const govt = govtContribution(own, income);
    const grow = (y: number, week: number, extra: number) => futureValue(balance, week, periodRate(ret / 100, 52), y * 52) + futureValue(0, extra, ret / 100, y);
    const labels = yearLabels(years, age);
    const values = labels.map((_, y) => grow(y, weekly, govt));
    const real = (1 + inflation / 100) ** years;
    return {
      results: [
        { label: 'Government adds a year', value: money(govt) },
        { label: 'Weekly amount for the full contribution', value: money(RATES.kiwisaver.contributionForMax / 52) },
        { label: 'You put in a year', value: money(own) },
        { label: 'Balance at 65', value: money(values[years], 0) },
        { label: 'In today’s dollars', value: money(values[years] / real, 0) },
        { label: 'Share of income you save', value: income === 0 ? 'No income entered' : pct((own / income) * 100, 1) },
      ],
      charts: [{
        type: 'line', title: 'Balance by age', labels, xLabel: 'Age', format: 'money',
        series: [{ name: 'With your payments', values }, { name: 'If you pay nothing more', values: labels.map((_, y) => grow(y, 0, 0)) }],
      }],
      notes: income > RATES.kiwisaver.govtIncomeCap ? ['Your income is over $180,000, so there is no government contribution.'] : [],
    };
  },
});
