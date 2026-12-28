import { futureValue, solve } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, percent, span } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

const LONGEST = 100;

export default defineTool({
  slug: 'savings-rate',
  category: 'saving-investing',
  title: 'Savings rate calculator',
  summary: 'Work out what share of your take-home pay you save, and how long until your investments could cover your spending.',
  keywords: ['savings rate calculator', 'financial independence calculator nz', 'fire calculator nz', 'how much of my income should i save'],
  inputs: {
    income: dollars('Take-home pay', 75_000, { min: 1, suffix: 'a year' }),
    spending: dollars('Spending', 55_000, { suffix: 'a year' }),
    invested: dollars('Already invested', 40_000, { help: 'Leave out your home. KiwiSaver counts, but is mostly locked in until 65.' }),
    growth: percent('Return after tax, fees and inflation', 4, { max: 15, suffix: '% a year', help: 'A guess about the future, not a promise.' }),
    draw: percent('Share you could live on each year', 4, { min: 1, max: 20, suffix: '% a year', help: 'The common 4% rule comes from US history. Some people use 3% to 3.5% to be safer.' }),
  },
  how: [
    'Savings rate = (take-home pay - spending) / take-home pay.',
    'The independence target is your yearly spending divided by the share you draw each year. We then find how long your savings take to grow to it, saving the same amount each year in today\'s dollars.',
    'NZ Super is not counted and would lower the target for later life. This is a rough guide, not financial advice.',
  ],
  run({ income, spending, invested, growth, draw }) {
    const saved = income - spending;
    const target = (spending / draw) * 100;
    const short = (years: number) => futureValue(invested, saved, growth / 100, years) - target;
    const time = short(0) >= 0 ? 'Already there'
      : short(LONGEST) < 0 ? 'Not on these numbers'
        : span(solve(short, 0, LONGEST) * 12);
    return {
      results: [
        { label: 'Savings rate', value: pct((saved / income) * 100, 1) },
        { label: 'Saved each year', value: money(saved, 0) },
        { label: 'Independence target', value: money(target, 0) },
        { label: 'Time to get there', value: time },
      ],
      tables: [{
        caption: 'If you saved a different share of your pay', head: ['Savings rate', 'Saved a year', 'Left to spend a year'],
        rows: [10, 20, 30, 50].map((s) => [pct(s), money((income * s) / 100, 0), money((income * (100 - s)) / 100, 0)]),
      }],
    };
  },
});
