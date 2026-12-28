import { addDays, addMonths, longDate } from '../../lib/dates';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'parental-leave-dates',
  category: 'family-benefits',
  title: 'Parental leave dates planner',
  summary: 'Plan parental leave from your due date: when to tell your employer, when leave and payments end, and your return date.',
  keywords: ['parental leave dates calculator', 'maternity leave when to tell employer nz', 'parental leave notice nz', 'when does maternity leave start nz'],
  inputs: {
    due: { type: 'date', label: 'Due date', default: '2027-06-15' },
    before: { type: 'number', label: 'Stop work before the due date', default: 2, min: 0, max: 6, integer: true, suffix: 'weeks', help: 'Ask Employment New Zealand if you need to stop more than 6 weeks before.' },
    paid: { type: 'number', label: 'Weeks of paid leave', default: 26, min: 0, max: 26, integer: true, suffix: 'weeks' },
    total: { type: 'number', label: 'Total leave including paid weeks', default: 40, min: 1, max: 52, integer: true, suffix: 'weeks', help: 'Up to 26 or 52 weeks, depending on how long you have worked there.' },
  },
  how: [
    'You need to tell your employer in writing at least three months before the due date. We count leave in whole weeks from the day you stop work.',
    'If you decide not to go back, give at least 21 days of notice before your leave ends, or longer if your agreement says so. Payments run beside the leave and are applied for through Inland Revenue.',
    'If the baby arrives early, leave starts then. Adoption, miscarriage and stillbirth have their own rules. Employment New Zealand has free help.',
  ],
  sources: ['employment-leave', 'employment-parental-leave'],
  run({ due, before, paid, total }) {
    const start = addDays(due, -before * 7);
    const back = addDays(start, total * 7);
    return {
      results: [
        { label: 'Tell your employer in writing by', value: longDate(addMonths(due, -3)) },
        { label: 'First day of leave', value: longDate(start) },
        { label: 'Last day of paid leave', value: paid === 0 ? 'No paid leave' : longDate(addDays(start, Math.min(paid, total) * 7 - 1)) },
        { label: 'First day back at work', value: longDate(back) },
        { label: 'If not returning, give notice by', value: longDate(addDays(back, -22)) },
        { label: "Baby's age when you go back", value: `About ${Math.max(0, total - before)} weeks` },
      ],
    };
  },
});
