import { futureValue, perPeriod } from '../../lib/finance';
import { money, num } from '../../lib/format';
import { dollars, percent, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

/** Lotto is 6 numbers from 40. Powerball adds 1 number from 14. */
const GAMES = { lotto: { price: 0.7, odds: 3_838_380 }, powerball: { price: 1.5, odds: 53_737_320 } };

export default defineTool({
  slug: 'lotto-money-invested',
  category: 'saving-investing',
  title: 'Lotto spend invested instead',
  summary: 'See what your weekly Lotto ticket would grow to if you invested the money instead, next to your real chance of the top prize.',
  keywords: ['lotto odds nz', 'lotto money invested', 'chance of winning powerball nz', 'bonus bonds alternative'],
  inputs: {
    spend: dollars('Lotto spend', 15, { min: 0.7, max: 10_000, suffix: 'a week' }),
    game: { type: 'select', label: 'You play', options: { lotto: 'Lotto only', powerball: 'Lotto with Powerball' }, default: 'powerball' },
    growth: percent('Investment return after tax and fees', 5, { max: 20, suffix: '% a year', help: 'A guess about the future. Returns are not guaranteed.' }),
    years: whole('Time', 20, { min: 1, max: 50, suffix: 'years' }),
  },
  how: [
    'The same amount is invested every week and grows at the yearly return you enter.',
    'The chance is for the top prize: 1 in 3,838,380 per line for Lotto First Division, or 1 in 53,737,320 with Powerball since the change to 14 Powerballs in September 2026. We assume 70 cents a line, or $1.50 with Powerball.',
    'Smaller prizes are left out, so this is not the full value of a ticket. Bonus Bonds, the old savings and prize scheme, stopped taking new money in 2020.',
    'If gambling is a worry, call the Gambling Helpline on 0800 654 655, any time.',
  ],
  sources: ['lotto-odds'],
  run({ spend, game, growth, years }) {
    const { price, odds } = GAMES[game];
    const r = perPeriod(growth, 52);
    const labels = yearLabels(years);
    const value = labels.map((_, y) => futureValue(0, spend, r, y * 52));
    const spent = labels.map((_, y) => spend * 52 * y);
    const lines = Math.floor(spend / price + 1e-9);
    const chance = 1 - (1 - 1 / odds) ** (lines * 52 * years);
    return {
      results: [
        { label: 'Invested instead', value: money(value[years], 0) },
        { label: 'Spent on tickets', value: money(spent[years], 0) },
        { label: 'Growth you miss out on', value: money(value[years] - spent[years], 0) },
        { label: 'Lines each week', value: num(lines) },
        { label: 'Chance of the top prize over that time', value: lines === 0 ? 'No full line at that spend' : `About 1 in ${num(1 / chance, 0)}` },
      ],
      charts: [{
        type: 'line', title: 'Money spent vs invested', labels, xLabel: 'Years', format: 'money',
        series: [{ name: 'Invested', values: value }, { name: 'Spent on tickets', values: spent }],
      }],
    };
  },
});
