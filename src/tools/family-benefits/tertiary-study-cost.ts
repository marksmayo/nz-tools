import { fixed, money, pct } from '../../lib/format';
import { studentLoan } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'tertiary-study-cost',
  category: 'family-benefits',
  title: 'Cost of a degree calculator',
  summary: 'Add up fees, course costs and borrowed living costs for a degree, and see how long the student loan takes to repay.',
  keywords: ['cost of a degree nz', 'university fees nz', 'student loan total calculator', 'fees free final year'],
  inputs: {
    fees: { type: 'number', label: 'Fees a year', default: 8000, min: 0, max: 200_000, prefix: '$', help: 'An estimate. Check the course page for your fees.' },
    years: { type: 'number', label: 'Years of study', default: 3, min: 1, max: 8, integer: true, suffix: 'years' },
    rise: { type: 'number', label: 'Fee rise each year', default: 5, min: 0, max: 20, suffix: '%' },
    course: { type: 'number', label: 'Books, laptop and course costs', default: 1000, min: 0, max: 50_000, prefix: '$', suffix: 'a year' },
    living: { type: 'number', label: 'Living costs you borrow', default: 320, min: 0, max: 2000, prefix: '$', suffix: 'a week', help: 'An estimate to replace with the StudyLink rate, or 0 if you live at home.' },
    weeks: { type: 'number', label: 'Weeks borrowed each year', default: 38, min: 0, max: 52, integer: true, suffix: 'weeks' },
    free: { type: 'checkbox', label: 'I finished in 2025 or 2026 and qualify for final-year Fees Free', default: false, help: 'Only for a first qualification, if you did not use first-year Fees Free.' },
    salary: { type: 'number', label: 'Salary after you graduate', default: 65_000, min: 0, max: 5_000_000, prefix: '$', suffix: 'a year' },
  },
  how: [
    'Fees rise each year by the percentage you enter. Course costs and living costs stay level. The total assumes you borrow everything.',
    'Final-year Fees Free covers up to $12,000 of final-year fees, but it ends with people who complete their study in 2026. Completing in 2027 or later does not qualify.',
    'Repayments are 12% of income over $24,128 with no pay rises. Loans are interest-free while you live in New Zealand. StudyLink fees and limits on course-related costs are not included.',
  ],
  sources: ['ird-fees-free', 'ird-student-loan'],
  run({ fees, years, rise, course, living, weeks, free, salary }) {
    const byYear = Array.from({ length: years }, (_, i) => fees * (1 + rise / 100) ** i);
    const allFees = byYear.reduce((t, f) => t + f, 0);
    const off = free ? Math.min(12_000, byYear[years - 1]) : 0;
    const livingTotal = living * weeks * years;
    const total = allFees + course * years + livingTotal - off;
    const repay = studentLoan(salary);
    return {
      results: [
        { label: 'Total to borrow', value: money(total, 0) },
        { label: 'Fees over the degree', value: money(allFees, 0) },
        { label: 'Fees Free takes off', value: money(off, 0) },
        { label: 'Repayments a year', value: money(repay, 0) },
        { label: 'Years to repay', value: repay === 0 ? 'No repayments at this income' : fixed(total / repay, 1) },
        { label: 'Fees as a share of the cost', value: pct(total === 0 ? 0 : ((allFees - off) / total) * 100, 0) },
      ],
      charts: [{
        type: 'stacked', title: 'Cost by year of study', labels: byYear.map((_, i) => `Year ${i + 1}`), format: 'money',
        series: [
          { name: 'Fees', values: byYear }, { name: 'Course costs', values: byYear.map(() => course) }, { name: 'Living costs', values: byYear.map(() => living * weeks) },
        ],
      }],
    };
  },
});
