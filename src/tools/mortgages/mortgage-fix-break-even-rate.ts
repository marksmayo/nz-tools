import { money, pct } from '../../lib/format';
import { dollars, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-fix-break-even-rate',
  category: 'mortgages',
  title: 'Fix for 1 year or longer: break-even rate',
  summary: 'Fix short or fix long? See the rate you would need to refix at next year for both choices to cost the same.',
  keywords: ['fix mortgage 1 or 2 years nz', 'how long to fix mortgage', 'break even mortgage rate', 'should i fix for 1 year or 2'],
  inputs: {
    loan: dollars('Loan balance', 500_000, { min: 1 }),
    short: yearlyRate('1 year fixed rate', 4.99),
    longYears: { type: 'select', label: 'Longer option', options: { '2': '2 years', '3': '3 years', '4': '4 years', '5': '5 years' }, default: '2' },
    long: yearlyRate('Longer fixed rate', 5.29),
    guess: yearlyRate('Your guess at the rate in a year', 5.3),
  },
  how: [
    'With a 2 year rate of 5.3% you pay 5.3 + 5.3 = 10.6 points of interest. If the 1 year rate is 5.0%, the second year has to be 5.6% for the costs to match. The longer options work the same way, with the remaining years averaged.',
    'If you think rates in a year will be below the break-even, the short fix wins. If you think they will be above it, the longer fix wins. Nobody can reliably predict rates, so certainty may matter more to you than the sum.',
    'The balance is treated as flat, which is close enough over a few years.',
  ],
  run({ loan, short, longYears, long, guess }) {
    const n = Number(longYears);
    const even = (n * long - short) / (n - 1);
    const gain = ((even - guess) * (n - 1) * loan) / 100;
    return {
      results: [
        { label: 'Break-even rate in a year', value: pct(even) },
        { label: 'Cheaper on your guess', value: gain >= 0 ? 'Fix for 1 year, then refix' : `Fix for ${n} years` },
        { label: 'Cheaper by', value: money(Math.abs(gain), 0) },
        { label: 'Interest saved in year one by going short', value: money(((long - short) * loan) / 100, 0) },
      ],
      notes: [`After the first year, the break-even is the average rate over the following ${n === 2 ? 'year' : `${n - 1} years`}.`],
    };
  },
});
