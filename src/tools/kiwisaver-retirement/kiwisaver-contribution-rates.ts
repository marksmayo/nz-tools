import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import {
  ageField, balanceField, contributionField, growthField, inflationField, project, returnField, salaryField,
} from '../../lib/kiwisaver-retirement';
import { takeHome } from '../../lib/tax';
import { defineTool, ToolError } from '../../lib/types';

const RATE_KEYS = ['3.0', '3.5', '4.0', '6.0', '8.0', '10.0'] as const;

export default defineTool({
  slug: 'kiwisaver-contribution-rates',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver contribution rate comparison',
  summary: 'Compare KiwiSaver at 3%, 3.5%, 4%, 6%, 8% and 10%: what each costs you now and what it adds by 65.',
  keywords: ['kiwisaver contribution rates', 'should i increase my kiwisaver', 'kiwisaver 3% vs 4%', 'kiwisaver 3.5% take home pay'],
  inputs: {
    age: ageField, balance: balanceField, salary: { ...salaryField, min: 1 },
    from: { ...contributionField, label: 'Compare this rate' },
    to: { ...contributionField, label: 'With this rate', default: '6.0' },
    ret: returnField, growth: growthField, inflation: inflationField,
  },
  how: [
    'Your contribution comes out of your pay after tax is worked out, so each extra dollar into KiwiSaver is a dollar less in the hand.',
    'The employer is assumed to pay the 3.5% minimum, or 3% if you have moved to the temporary lower rate and your employer matches it. Many employers pay more, so check your agreement.',
    'All balances at 65 are in today’s dollars. The planned rise to a 4% minimum from 1 April 2028 is not built in.',
  ],
  sources: ['ird-kiwisaver', 'ird-esct', 'fma-kiwisaver-projections'],
  run({ age, balance, salary, from, to, ret, growth, inflation }) {
    if (from === to) throw new ToolError('Choose two different contribution rates to compare.');
    const years = 65 - age;
    const at = (key: string) => {
      const own = Number(key) / 100;
      const { end } = project({
        balance, salary, years, own, employer: Math.min(own, RATES.kiwisaver.minRate), growth: growth / 100, ret: ret / 100,
      });
      return { own: (salary * own) / 52, net: takeHome(salary, { kiwisaver: own }).net / 52, end: end / (1 + inflation / 100) ** years };
    };
    const a = at(from);
    const b = at(to);
    const all = RATE_KEYS.map((k) => ({ name: `${Number(k)}%`, ...at(k) }));
    return {
      results: [
        { label: 'Difference at 65', value: money(b.end - a.end, 0) },
        { label: 'Change in take-home pay a week', value: money(b.net - a.net) },
        { label: `Balance at 65 on ${Number(from)}%`, value: money(a.end, 0) },
        { label: `Balance at 65 on ${Number(to)}%`, value: money(b.end, 0) },
      ],
      tables: [{
        caption: 'Every contribution rate',
        head: ['Rate', 'You put in a week', 'Take-home a week', 'Balance at 65'],
        rows: all.map((r) => [r.name, money(r.own), money(r.net), money(r.end, 0)]),
      }],
      charts: [{
        type: 'bar', title: 'Balance at 65 by contribution rate', labels: all.map((r) => r.name), xLabel: 'Your contribution', format: 'money',
        series: [{ name: 'Balance in today’s dollars', values: all.map((r) => r.end) }],
      }],
      notes: ['The 3% rate is temporary, and you have to apply to Inland Revenue to use it.'],
    };
  },
});
