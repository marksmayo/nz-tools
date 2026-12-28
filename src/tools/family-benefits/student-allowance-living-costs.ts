import { sum } from '../../lib/family-benefits';
import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'student-allowance-living-costs',
  category: 'family-benefits',
  title: 'Tertiary student weekly budget',
  summary: 'Check whether student allowance or living cost payments and part-time work cover rent, food and other student costs.',
  keywords: ['student budget calculator nz', 'student living costs loan', 'student allowance budget', 'studylink living costs'],
  inputs: {
    support: { type: 'number', label: 'StudyLink payment after tax', default: 320, min: 0, max: 5000, prefix: '$', suffix: 'a week', help: 'An estimate to replace with your Student Allowance or loan living costs from StudyLink.' },
    borrowed: { type: 'checkbox', label: 'That payment is a student loan', default: true, help: 'Living costs are borrowed. Student Allowance is not paid back.' },
    job: { type: 'number', label: 'Part-time work after tax', default: 180, min: 0, max: 5000, prefix: '$', suffix: 'a week' },
    family: { type: 'number', label: 'Help from family or a scholarship', default: 0, min: 0, max: 5000, prefix: '$', suffix: 'a week' },
    rent: { type: 'number', label: 'Rent or hall fees', default: 230, min: 0, max: 5000, prefix: '$', suffix: 'a week' },
    food: { type: 'number', label: 'Food', default: 90, min: 0, max: 5000, prefix: '$', suffix: 'a week' },
    bills: { type: 'number', label: 'Power, internet and phone', default: 45, min: 0, max: 5000, prefix: '$', suffix: 'a week' },
    travel: { type: 'number', label: 'Transport', default: 35, min: 0, max: 5000, prefix: '$', suffix: 'a week' },
    fun: { type: 'number', label: 'Going out, clothes and everything else', default: 60, min: 0, max: 5000, prefix: '$', suffix: 'a week' },
    weeks: { type: 'number', label: 'Weeks of study', default: 38, min: 1, max: 52, integer: true, suffix: 'weeks' },
  },
  how: [
    'Weekly costs are taken from weekly money coming in. The loan figure is the StudyLink payment multiplied by the weeks of study, if you borrow it.',
    'Payments usually stop over the summer break and rent usually does not. Student Allowance depends on your age, parents\' income and living situation, and it can drop if you earn too much, so check with StudyLink.',
  ],
  sources: ['govt'],
  run({ support, borrowed, job, family, rent, food, bills, travel, fun, weeks }) {
    const income = support + job + family;
    const costs = [rent, food, bills, travel, fun];
    const spent = sum(costs);
    const left = income - spent;
    return {
      results: [
        { label: left >= 0 ? 'Left over each week' : 'Short each week', value: money(Math.abs(left)) },
        { label: 'Money in each week', value: money(income) },
        { label: 'Money out each week', value: money(spent) },
        { label: 'Position after the study year', value: money(left * weeks, 0) },
        { label: 'Added to your student loan', value: money(borrowed ? support * weeks : 0, 0) },
        { label: 'Rent as a share of money in', value: income === 0 ? 'No money coming in' : pct((rent / income) * 100, 0) },
      ],
      charts: [{ type: 'bar', title: 'Weekly costs', labels: ['Rent', 'Food', 'Bills', 'Transport', 'Everything else'], format: 'money', series: [{ name: 'A week', values: costs }] }],
    };
  },
});
