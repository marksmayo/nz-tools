import { money, num, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'cagr',
  category: 'saving-investing',
  title: 'Annual growth rate (CAGR) calculator',
  summary: 'Work out the average yearly growth between a starting and ending value, for a house, a share, a fund or a business.',
  keywords: ['cagr calculator', 'annual growth rate', 'average yearly return', 'house price growth per year'],
  inputs: {
    start: dollars('Starting value', 500_000, { min: 1, max: 1_000_000_000 }),
    end: dollars('Ending value', 750_000, { max: 1_000_000_000 }),
    years: percent('Time between them', 10, { min: 1, suffix: 'years', help: 'Decimals are fine: 2.5 is two and a half years.' }),
  },
  how: [
    'CAGR = (ending value / starting value) to the power of 1 / years, minus 1. It is the steady yearly rate that would take you from one value to the other.',
    'It assumes no money was added or taken out along the way. If you made deposits, the result will overstate your return.',
    'The simple average (total growth divided by years) is shown for contrast. It ignores compounding.',
  ],
  run({ start, end, years }) {
    const multiple = end / start;
    return {
      results: [
        { label: 'Annual growth rate', value: `${pct((multiple ** (1 / years) - 1) * 100)} a year` },
        { label: 'Total growth', value: pct((multiple - 1) * 100) },
        { label: 'Change in value', value: money(end - start) },
        { label: 'Times the start', value: `${num(multiple)} x` },
        { label: 'Simple average', value: `${pct(((multiple - 1) * 100) / years)} a year` },
      ],
    };
  },
});
