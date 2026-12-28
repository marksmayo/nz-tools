import { money } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'pocket-money',
  category: 'family-benefits',
  title: 'Pocket money calculator',
  summary: "Set weekly pocket money from your child's age and chores, split it into save, spend and give, and see the yearly total.",
  keywords: ['pocket money nz', 'how much pocket money by age', 'pocket money chores', 'kids allowance calculator'],
  inputs: {
    age: { type: 'number', label: "Child's age", default: 9, min: 3, max: 18, integer: true, suffix: 'years' },
    perYear: { type: 'number', label: 'Base for each year of age', default: 1, min: 0, max: 50, prefix: '$', help: '$1 a week per year of age is a common starting point, not a rule.' },
    chores: { type: 'number', label: 'Paid chores a week', default: 3, min: 0, max: 50, integer: true },
    perChore: { type: 'number', label: 'Paid for each chore', default: 1, min: 0, max: 100, prefix: '$' },
    save: { type: 'number', label: 'Save', default: 30, min: 0, max: 100, suffix: '%' },
    give: { type: 'number', label: 'Give', default: 10, min: 0, max: 100, suffix: '%' },
  },
  how: ['Weekly pocket money is age x the base amount plus chores x the chore rate. Save and give are set aside and the rest is theirs to spend. The year-by-year table raises the base on each birthday.'],
  run({ age, perYear, chores, perChore, save, give }) {
    if (save + give > 100) throw new ToolError('Save and give add up to more than 100%. Lower one of them.');
    const earned = chores * perChore;
    const weekly = age * perYear + earned;
    const spend = 100 - save - give;
    return {
      results: [
        { label: 'Pocket money a week', value: money(weekly) },
        { label: 'To spend', value: money((weekly * spend) / 100) },
        { label: 'To save', value: money((weekly * save) / 100) },
        { label: 'To give', value: money((weekly * give) / 100) },
        { label: 'Cost to you a year', value: money(weekly * 52) },
        { label: 'They save in a year', value: money((weekly * save * 52) / 100) },
      ],
      tables: [{
        caption: 'As they get older', head: ['Age', 'A week', 'A year'],
        rows: Array.from({ length: 19 - age }, (_, i) => {
          const w = (age + i) * perYear + earned;
          return [String(age + i), money(w), money(w * 52)];
        }),
      }],
    };
  },
});
