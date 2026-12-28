import { futureValue } from '../../lib/finance';
import { money } from '../../lib/format';
import { govtContribution, inflationField, periodRate, returnField, yearLabels } from '../../lib/kiwisaver-retirement';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-kids',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver for kids calculator',
  summary: 'See what small regular KiwiSaver payments for a child could be worth at 18, and at 65 if left to grow.',
  keywords: ['kiwisaver for kids', 'kiwisaver for children', 'should i start kiwisaver for my baby', 'kids kiwisaver calculator'],
  inputs: {
    age: { type: 'number', label: 'Child’s age now', default: 2, min: 0, max: 17, integer: true, suffix: 'years' },
    balance: { type: 'number', label: 'Balance now', default: 0, min: 0, max: 1_000_000, prefix: '$' },
    weekly: { type: 'number', label: 'You put in until 18', default: 10, min: 0, max: 10_000, prefix: '$', suffix: 'a week' },
    ret: { ...returnField, default: 5.5 },
    inflation: inflationField,
  },
  how: [
    'Weekly payments grow at the return you choose until the child turns 18. After that the tool adds nothing more and leaves the balance invested until 65.',
    'There is no government contribution before 16. From 1 July 2025, members aged 16 and 17 get 25 cents for each dollar put in, up to $260.72 a year. The old $1,000 kick-start ended in 2015.',
    'KiwiSaver money is locked in until 65, apart from a first home and a few hardship or illness cases. If the money is for study or a car, a savings account or managed fund may suit better. For a child under 16, all guardians need to agree to join.',
  ],
  sources: ['ird-kiwisaver-government', 'ird-kiwisaver', 'fma-kiwisaver-projections'],
  run({ age, balance, weekly, ret, inflation }) {
    const years = 18 - age;
    const values = [balance];
    let govt = 0;
    for (let y = 0; y < years; y++) {
      const extra = age + y >= 16 ? govtContribution(weekly * 52, 0) : 0;
      govt += extra;
      values.push(futureValue(values[y], weekly, periodRate(ret / 100, 52), 52) + extra);
    }
    const at18 = values[years];
    const at65 = at18 * (1 + ret / 100) ** 47;
    return {
      results: [
        { label: 'Balance at 18', value: money(at18, 0) },
        { label: 'You put in by 18', value: money(weekly * 52 * years, 0) },
        { label: 'Government adds by 18', value: money(govt) },
        { label: 'At 65 with nothing more added', value: money(at65, 0) },
        { label: 'At 65 in today’s dollars', value: money(at65 / (1 + inflation / 100) ** (65 - age), 0) },
      ],
      charts: [{
        type: 'line', title: 'Balance until 18', labels: yearLabels(years, age), xLabel: 'Age', format: 'money',
        series: [{ name: 'Balance', values }],
      }],
    };
  },
});
