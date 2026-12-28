import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { kiwisaverField, loanField, payOptions } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'hourly-to-salary',
  category: 'tax-pay',
  title: 'Hourly rate to annual salary',
  summary: 'Turn an hourly rate and weekly hours into annual, monthly, fortnightly and weekly pay, before and after tax.',
  keywords: ['hourly rate to salary nz', 'hourly to annual salary', 'wage calculator nz', 'how much is $30 an hour a year'],
  inputs: {
    rate: { type: 'number', label: 'Hourly rate before tax', default: 30, min: 0.01, max: 10_000, prefix: '$' },
    hours: { type: 'number', label: 'Paid hours a week', default: 40, min: 0.25, max: 168, suffix: 'hours' },
    weeks: { type: 'number', label: 'Paid weeks a year', default: 52, min: 1, max: 52, suffix: 'weeks', help: 'Leave at 52 if you get paid annual leave.' },
    kiwisaver: kiwisaverField,
    loan: loanField,
  },
  how: [
    'Annual pay is the hourly rate times weekly hours times paid weeks. Monthly, fortnightly and weekly figures spread that over the whole year.',
    'Tax uses the 2026/27 brackets for a main job (tax code M). KiwiSaver, the ACC levy and any student loan repayment also come off.',
    'Casual workers paid 8% holiday pay with each pay should add it to the hourly rate first.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-student-loan', 'employment-minimum-wage'],
  run({ rate, hours, weeks, kiwisaver, loan }) {
    const t = takeHome(rate * hours * weeks, payOptions(kiwisaver, loan));
    const row = (name: string, d: number) => [name, money(t.gross / d), money(t.net / d)];
    return {
      results: [
        { label: 'Annual pay before tax', value: money(t.gross) },
        { label: 'Take-home a year', value: money(t.net) },
        { label: 'Take-home a week', value: money(t.net / 52) },
        { label: 'Take-home per paid hour', value: money(t.net / (hours * weeks)) },
      ],
      tables: [{
        caption: 'Pay by period',
        head: ['Period', 'Before tax', 'Take-home'],
        rows: [row('Year', 1), row('Month', 12), row('Fortnight', 26), row('Week', 52)],
      }],
      notes: rate < RATES.minimumWage.adult
        ? [`This is below the adult minimum wage of ${money(RATES.minimumWage.adult)} an hour from 1 April 2026. Lower rates only apply to some starting-out and training workers. Employment New Zealand can help.`]
        : [],
    };
  },
});
