import { money, pct } from '../../lib/format';
import { dollars, percent, PIR, RWT, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'pie-vs-term-deposit',
  category: 'saving-investing',
  title: 'PIE fund vs term deposit calculator',
  summary: 'Compare a PIE fund taxed at your PIR with a term deposit taxed at your RWT rate, and see which leaves you with more after tax.',
  keywords: ['pie vs term deposit', 'pie fund tax advantage', 'cash pie calculator', 'pir vs rwt'],
  inputs: {
    amount: dollars('Amount', 20_000, { min: 1 }),
    pie: percent('PIE return after fees, before tax', 3.8, { max: 30, suffix: '% a year', help: 'An example. Use the current rate for the PIE you are looking at.' }),
    pir: { type: 'select', label: 'Your PIR', options: PIR, default: '28.0' },
    td: percent('Term deposit rate', 4, { max: 30, suffix: '% a year', help: 'An example. Use the rate your bank quotes.' }),
    rwt: { type: 'select', label: 'Your RWT rate', options: RWT, default: '33.0' },
    years: whole('Time', 5, { min: 1, max: 30, suffix: 'years' }),
  },
  how: [
    'A portfolio investment entity (PIE) pays tax on your share of its income at your prescribed investor rate, which is never more than 28%. Term deposit interest is taxed at your income tax rate, up to 39%.',
    'Both are shown with the after-tax return reinvested once a year. The whole PIE return is treated as taxable, which suits cash and term PIEs. Share funds are taxed differently.',
    'This compares tax, not risk. Check whether each product is covered by the Depositor Compensation Scheme and when you can get your money out.',
  ],
  sources: ['ird-pir', 'ird-rwt'],
  run({ amount, pie, pir, td, rwt, years }) {
    const pieNet = pie * (1 - Number(pir) / 100);
    const keep = 1 - Number(rwt) / 100;
    const tdNet = td * keep;
    const labels = yearLabels(years);
    const grow = (rate: number) => labels.map((_, y) => amount * (1 + rate / 100) ** y);
    const [a, b] = [grow(pieNet), grow(tdNet)];
    const gap = a[years] - b[years];
    return {
      results: [
        { label: 'Better after tax', value: Math.abs(gap) < 0.005 ? 'No difference' : gap > 0 ? 'PIE fund' : 'Term deposit' },
        { label: 'Ahead by', value: money(Math.abs(gap)) },
        { label: 'PIE after tax', value: `${pct(pieNet)} a year` },
        { label: 'Term deposit after tax', value: `${pct(tdNet)} a year` },
        { label: 'Term deposit rate needed to match the PIE', value: pct(pieNet / keep) },
      ],
      charts: [{
        type: 'line', title: 'Value after tax', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'PIE fund', values: a }, { name: 'Term deposit', values: b }],
      }],
    };
  },
});
