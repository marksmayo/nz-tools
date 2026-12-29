import { addMonths, diffDays } from '../../lib/dates';
import { money, pct } from '../../lib/format';
import { dollars, yearlyRate } from '../../lib/mortgages';
import { annualGrowth, grow } from '../../lib/property';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'capital-gain-calculator',
  category: 'property',
  title: 'House capital gain calculator',
  summary: 'Work out how much your house has gained, the growth per year, and what is left once inflation is taken off.',
  keywords: ['house capital gain calculator nz', 'property growth per year', 'real house price growth', 'how much has my house gone up'],
  inputs: {
    paid: dollars('Price you paid', 520_000, { min: 1 }),
    bought: { type: 'date', label: 'Date you bought', default: '2016-03-01' },
    improvements: dollars('Spent on improvements', 40_000, { help: 'Renovations and additions, not everyday upkeep.' }),
    value: dollars('Value or sale price', 810_000, { min: 1 }),
    sold: { type: 'date', label: 'Date of that value', default: 'today' },
    inflation: yearlyRate('Average inflation', 3, { help: 'An estimate. The Reserve Bank’s inflation calculator gives the actual figure for your dates.' }),
  },
  how: [
    'The gain is today’s value less the price you paid and what you spent improving it. Growth per year is the steady yearly rate that would turn your total cost into the value.',
    'Real gain raises your total cost by inflation first, so it shows whether you are ahead in buying power. Improvements are treated as if you made them on the day you bought.',
    'Mortgage interest, rates, insurance and selling costs are not included, and neither is tax.',
  ],
  run({ paid, bought, improvements, value, sold, inflation }) {
    if (sold < addMonths(bought, 12)) throw new ToolError('Choose dates at least a year apart to work out yearly growth.');
    const years = diffDays(bought, sold) / 365.25;
    if (years > 100) throw new ToolError('Choose dates no more than 100 years apart.');
    const cost = paid + improvements;
    const yearly = annualGrowth(cost, value, years);
    const inflated = grow(cost, inflation, years);
    return {
      results: [
        { label: 'Gain', value: money(value - cost, 0) },
        { label: 'Growth in total', value: pct((value / cost - 1) * 100, 1) },
        { label: 'Growth per year', value: pct(yearly) },
        { label: 'Real gain in today’s dollars', value: money(value - inflated, 0) },
        { label: 'Real growth per year', value: pct(((1 + yearly / 100) / (1 + inflation / 100) - 1) * 100) },
      ],
    };
  },
});
