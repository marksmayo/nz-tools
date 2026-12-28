import { futureValue } from '../../lib/finance';
import { money } from '../../lib/format';
import {
  ageField, contributionField, employerField, govtContribution, inflationField, periodRate, returnField, salaryField,
} from '../../lib/kiwisaver-retirement';
import { employerContribution } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-savings-suspension',
  category: 'kiwisaver-retirement',
  title: 'Cost of a KiwiSaver savings suspension',
  summary: 'See what pausing KiwiSaver puts back in your pay now, and how much less you could have at 65.',
  keywords: ['kiwisaver savings suspension', 'stop kiwisaver contributions', 'kiwisaver contributions holiday', 'pause kiwisaver cost'],
  inputs: {
    age: ageField,
    salary: { ...salaryField, min: 1 },
    months: { type: 'number', label: 'Length of the pause', default: 12, min: 3, max: 12, integer: true, suffix: 'months', help: 'You can apply for 3 to 12 months at a time.' },
    own: contributionField, employer: employerField, ret: returnField, inflation: inflationField,
  },
  how: [
    'While you pause, your own contributions stay in your pay. Your employer can stop theirs too, and you may miss some or all of the government contribution. The tool assumes all three stop.',
    'The missed money is then grown to age 65 at the return you choose, and shown in today’s dollars. The government part is worked out as if the pause falls inside one KiwiSaver year (1 July to 30 June).',
    'You can usually apply once you have been a member for a year. If money is very tight, a move to the temporary 3% rate keeps the employer contribution coming in. MoneyTalks (0800 345 123) gives free budgeting help.',
  ],
  sources: ['ird-savings-suspension', 'ird-kiwisaver', 'ird-kiwisaver-government', 'ird-esct', 'fma-kiwisaver-projections'],
  run({ age, salary, months, own, employer, ret, inflation }) {
    const mine = (salary * Number(own)) / 100;
    const boss = employerContribution(salary, employer / 100).net;
    const off = months / 12;
    const govt = govtContribution(mine, salary) - govtContribution(mine * (1 - off), salary);
    const rate = periodRate(ret / 100, 12);
    const left = (65 - age) * 12 - months;
    const lost = futureValue(futureValue(0, (mine + boss) / 12, rate, months) + govt, 0, rate, left);
    const real = lost / (1 + inflation / 100) ** (65 - age);
    return {
      results: [
        { label: 'Less in KiwiSaver at 65, in today’s dollars', value: money(real, 0) },
        { label: 'Less in KiwiSaver at 65', value: money(lost, 0) },
        { label: 'Extra in your pay while paused', value: money(mine * off) },
        { label: 'Extra in your pay each fortnight', value: money(mine / 26) },
        { label: 'Employer money missed', value: money(boss * off) },
        { label: 'Government money missed', value: money(govt) },
      ],
    };
  },
});
