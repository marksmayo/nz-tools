import { addMonths, age, diffDays, longDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const weeks = (days: number) => `${plural(Math.floor(days / 7), 'week')} and ${plural(days % 7, 'day')}`;
export default defineTool({
  slug: 'baby-age',
  category: 'family-benefits',
  title: 'Baby age calculator in weeks and months',
  summary: 'Find your baby’s age in weeks, months and days, plus the corrected age for a baby born early.',
  keywords: ['baby age calculator', 'baby age in weeks', 'corrected age premature baby', 'how many weeks old is my baby'],
  inputs: {
    birth: { type: 'date', label: 'Birth date', default: '2026-09-01' },
    due: { type: 'date', label: 'Due date', default: '2026-09-15', help: 'Used for the corrected age.' },
    on: { type: 'date', label: 'Age on', default: 'today' },
  },
  how: [
    'Months are calendar months from the birth date. Corrected age counts from the due date instead of the birth date.',
    'Corrected age is mostly used for babies born before 37 weeks, often until about age two. Vaccinations go by actual age unless your doctor or nurse says otherwise. This is not medical advice.',
  ],
  sources: ['health-nz'],
  run({ birth, due, on }) {
    const days = diffDays(birth, on);
    if (days < 0) throw new ToolError('Choose a date on or after the birth date.');
    const a = age(birth, on);
    const early = diffDays(birth, due);
    const corrected = diffDays(due, on);
    const text = early <= 0 ? 'Same as actual age, not born early'
      : corrected < 0 ? `${plural(-corrected, 'day')} until the due date` : weeks(corrected);
    return {
      results: [
        { label: 'Age in weeks', value: weeks(days) },
        { label: 'Age in months', value: `${plural(a.years * 12 + a.months, 'month')} and ${plural(a.days, 'day')}` },
        { label: 'Age in days', value: plural(days, 'day') },
        { label: 'Corrected age', value: text },
        { label: 'Six months old on', value: longDate(addMonths(birth, 6)) },
        { label: 'First birthday', value: longDate(addMonths(birth, 12)) },
      ],
    };
  },
});
