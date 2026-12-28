import { addDays, addMonths, age, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const NEW_RULES = '2024-07-01';

export default defineTool({
  slug: 'bright-line-test',
  category: 'property',
  title: 'Bright-line test checker',
  summary: 'Enter when you got the title and when you signed to sell to see if the two-year bright-line property test applies.',
  keywords: ['bright line test nz', 'brightline 2 years', 'do i pay tax selling my house', 'bright line test dates'],
  inputs: {
    bought: { type: 'date', label: 'Date the title was transferred to you', default: '2025-06-01', help: 'Usually settlement day, not the day you signed.' },
    sold: { type: 'date', label: 'Date you sign the agreement to sell', default: 'today', help: 'The date the sale agreement becomes binding, not settlement day.' },
    use: { type: 'select', label: 'How the property was used', options: { home: 'My main home for more than half the time', other: 'Rental, holiday home or something else' }, default: 'other' },
    inherited: { type: 'checkbox', label: 'I inherited it', default: false },
  },
  how: [
    'For property sold on or after 1 July 2024, the bright-line test applies if you agree to sell within two years of getting the title. We count the second anniversary itself as inside the two years, to be on the safe side.',
    'A main home is generally excluded if more than half the land was used as your home, for more than half the time you owned it. Inherited property is generally excluded too.',
    'Passing this test does not settle everything. Profit can still be taxable if you bought intending to resell, or are a dealer, developer or builder. The main home exclusion can be lost if you use it often. Different dates apply to off-the-plan purchases, gifts, trusts, subdivisions and relationship property. Check with Inland Revenue or a tax adviser before you sign.',
  ],
  sources: ['ird-brightline'],
  run({ bought, sold, use, inherited }) {
    if (sold < NEW_RULES) throw new ToolError('This checks sales agreed on or after 1 July 2024. Earlier sales can fall under 5 or 10 year rules, so check with Inland Revenue.');
    if (sold < bought) throw new ToolError('The sale date needs to be after the date you got the title.');
    const anniversary = addMonths(bought, 24);
    const inside = sold <= anniversary;
    const held = age(bought, sold);
    const excluded = inherited ? 'Inherited property is generally excluded' : 'The main home exclusion is likely to apply';
    return {
      results: [
        { label: 'Result', value: !inside ? 'Outside the bright-line period' : inherited || use === 'home' ? excluded : 'The bright-line test applies' },
        { label: 'First day outside the two years', value: longDate(addDays(anniversary, 1)) },
        { label: 'Time owned', value: `${plural(held.years, 'year')}, ${plural(held.months, 'month')}, ${plural(held.days, 'day')}` },
      ],
      notes: inside && !inherited && use === 'other'
        ? ['Any profit is likely to be taxed at your income tax rate. The bright-line tax tool estimates how much.']
        : ['Other property tax rules can still apply, for example if you bought intending to resell.'],
    };
  },
});
