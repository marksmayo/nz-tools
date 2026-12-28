import { money, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const RULES = {
  jobseeker: { limit1: 160, rate1: 70, limit2: 160, rate2: 70 },
  sole: { limit1: 160, rate1: 30, limit2: 250, rate2: 70 },
};
export default defineTool({
  slug: 'benefit-abatement',
  category: 'family-benefits',
  title: 'Working on a benefit: what you keep',
  summary: 'See how part-time earnings reduce a benefit, what you keep from each hour, and when the benefit stops.',
  keywords: ['benefit abatement calculator nz', 'how much can i earn on jobseeker', 'working part time on benefit nz', 'sole parent support earnings'],
  inputs: {
    type: { type: 'select', label: 'Benefit', options: { jobseeker: 'Jobseeker Support', sole: 'Sole Parent Support', custom: 'Enter my own rules' }, default: 'sole' },
    benefit: { type: 'number', label: 'Weekly benefit after tax', default: 521.52, min: 0, max: 5000, prefix: '$', help: '$521.52 is Sole Parent Support from 1 April 2026. Use your own amount from MyMSD.' },
    pay: { type: 'number', label: 'Hourly pay before tax', default: 25, min: 0.01, max: 500, prefix: '$' },
    hours: { type: 'number', label: 'Hours a week', default: 15, min: 0, max: 60, suffix: 'hours' },
    tax: { type: 'number', label: 'Tax and ACC on your wages', default: 19.25, min: 0, max: 50, suffix: '%', help: 'Secondary code S is 17.5% plus the 1.75% ACC levy.' },
    limit1: { type: 'number', label: 'Reduction starts at', default: 160, min: 0, max: 5000, prefix: '$', suffix: 'a week', showIf: { field: 'type', in: ['custom'] } },
    rate1: { type: 'number', label: 'First reduction', default: 30, min: 0, max: 100, suffix: 'cents per $1', showIf: { field: 'type', in: ['custom'] } },
    limit2: { type: 'number', label: 'Second reduction starts at', default: 250, min: 0, max: 5000, prefix: '$', suffix: 'a week', showIf: { field: 'type', in: ['custom'] } },
    rate2: { type: 'number', label: 'Second reduction', default: 70, min: 1, max: 100, suffix: 'cents per $1', showIf: { field: 'type', in: ['custom'] } },
  },
  how: [
    'We take earnings before tax each week. Jobseeker Support drops 70 cents for each dollar over $160. Sole Parent Support drops 30 cents for each dollar between $160 and $250, then 70 cents. Choose your own rules if Work and Income has told you something different.',
    'We confirmed these limits from published guides rather than the Work and Income deduction tables, so check them before you rely on them. Couples are assessed on joint income.',
    'Accommodation Supplement, Temporary Additional Support, childcare help and debt repayments can change as well. Always tell Work and Income about earnings straight away.',
  ],
  sources: ['wi-benefits', 'ird-tax-rates'],
  run({ type, benefit, pay, hours, tax, ...own }) {
    const rule = type === 'custom' ? own : RULES[type];
    if (rule.limit2 < rule.limit1) throw new ToolError('The second reduction must start at or above the first.');
    const earned = pay * hours;
    const band = rule.limit2 - rule.limit1;
    const middle = (band * rule.rate1) / 100;
    const cut = (e: number) => Math.min(benefit,
      (Math.min(Math.max(0, e - rule.limit1), band) * rule.rate1 + Math.max(0, e - rule.limit2) * rule.rate2) / 100);
    const stops = benefit <= middle && rule.rate1 > 0 ? rule.limit1 + (benefit * 100) / rule.rate1 : rule.limit2 + ((benefit - middle) * 100) / rule.rate2;
    const wages = earned * (1 - tax / 100);
    const total = benefit - cut(earned) + wages;
    const steps = Array.from({ length: 21 }, (_, i) => i * 50);
    return {
      results: [
        { label: 'Total income a week', value: money(total) },
        { label: 'Benefit reduced by', value: money(cut(earned)) },
        { label: 'Benefit you still get', value: money(benefit - cut(earned)) },
        { label: 'Better off from working by', value: money(total - benefit) },
        { label: 'Share of wages you keep', value: pct(earned === 0 ? 0 : ((total - benefit) / earned) * 100, 1) },
        { label: 'Benefit stops at earnings of', value: `${money(stops, 0)} a week` },
      ],
      charts: [{
        type: 'line', title: 'Weekly income by earnings', labels: steps.map((s) => `$${s}`), xLabel: 'Weekly earnings before tax', format: 'money',
        series: [
          { name: 'Total after tax', values: steps.map((e) => benefit - cut(e) + e * (1 - tax / 100)) },
          { name: 'Benefit', values: steps.map((e) => benefit - cut(e)) },
        ],
      }],
    };
  },
});
