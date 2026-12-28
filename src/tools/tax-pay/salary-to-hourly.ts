import { RATES } from '../../data/rates';
import { money, num } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { salaryField } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'salary-to-hourly',
  category: 'tax-pay',
  title: 'Salary to hourly rate',
  summary: 'Find the hourly rate behind a salary, including the real rate once unpaid extra hours are counted.',
  keywords: ['salary to hourly nz', 'annual salary to hourly rate', 'unpaid overtime calculator', 'what is my hourly rate'],
  inputs: {
    salary: salaryField,
    hours: { type: 'number', label: 'Contract hours a week', default: 40, min: 1, max: 100, suffix: 'hours' },
    extra: { type: 'number', label: 'Unpaid extra hours a week', default: 4, min: 0, max: 68, suffix: 'hours' },
    weeks: { type: 'number', label: 'Weeks a year you work extra', default: 46, min: 0, max: 52, suffix: 'weeks', help: 'Leave out holidays and quiet weeks.' },
  },
  how: [
    'The contract rate is your salary divided by 52 weeks of contract hours, which includes paid leave.',
    'The real rate divides the same salary by contract hours plus the unpaid hours you add. Take-home per hour uses 2026/27 income tax and the ACC levy, without KiwiSaver or a student loan.',
    'Salaried staff must still get at least the minimum wage for every hour worked. This averages over a year, but the legal test applies to each pay period, so a busy fortnight can fall short even if the average looks fine.',
  ],
  sources: ['employment-minimum-wage', 'ird-tax-rates', 'ird-acc'],
  run({ salary, hours, extra, weeks }) {
    const contract = hours * 52;
    const unpaid = extra * weeks;
    const rate = salary / contract;
    const real = salary / (contract + unpaid);
    return {
      results: [
        { label: 'Real hourly rate', value: money(real) },
        { label: 'Contract hourly rate', value: money(rate) },
        { label: 'Take-home per hour worked', value: money(takeHome(salary).net / (contract + unpaid)) },
        { label: 'Unpaid hours a year', value: num(unpaid) },
        { label: 'Unpaid hours at your contract rate', value: money(unpaid * rate) },
      ],
      notes: real < RATES.minimumWage.adult
        ? [`The real rate is below the adult minimum wage of ${money(RATES.minimumWage.adult)} an hour from 1 April 2026. Talk to your employer, or contact Employment New Zealand.`]
        : [],
    };
  },
});
