import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const LIMITS = { female: { week: 10, day: 2, occasion: 4 }, male: { week: 15, day: 3, occasion: 5 } } as const;
export default defineTool({
  slug: 'alcohol-guidelines',
  category: 'health-fitness',
  title: 'Low-risk drinking check',
  summary: 'Compare your week of drinking with New Zealand’s low-risk alcohol advice, including daily amounts and alcohol-free days.',
  keywords: ['low risk drinking advice nz', 'how much alcohol is too much', 'standard drinks per week nz', 'alcohol free days'],
  inputs: {
    sex: { type: 'select', label: 'Advice for', options: { female: 'Women', male: 'Men' }, default: 'female' },
    pregnant: { type: 'checkbox', label: 'Pregnant, trying to be, or breastfeeding', default: false },
    d1: { type: 'number', label: 'Monday', default: 0, min: 0, max: 100, suffix: 'standard drinks', help: 'One standard drink is 10 g of alcohol. A 330 ml can at 5% is 1.3.' },
    d2: { type: 'number', label: 'Tuesday', default: 0, min: 0, max: 100, suffix: 'standard drinks' },
    d3: { type: 'number', label: 'Wednesday', default: 1, min: 0, max: 100, suffix: 'standard drinks' },
    d4: { type: 'number', label: 'Thursday', default: 0, min: 0, max: 100, suffix: 'standard drinks' },
    d5: { type: 'number', label: 'Friday', default: 2, min: 0, max: 100, suffix: 'standard drinks' },
    d6: { type: 'number', label: 'Saturday', default: 2, min: 0, max: 100, suffix: 'standard drinks' },
    d7: { type: 'number', label: 'Sunday', default: 0, min: 0, max: 100, suffix: 'standard drinks' },
  },
  how: [
    'Current advice for adults, checked in December 2026: women no more than 2 standard drinks a day and 10 a week, men no more than 3 a day and 15 a week, both with at least two alcohol-free days. To lower the risk of injury, no more than 4 for women or 5 for men on any one occasion.',
    'Low-risk is not no-risk, and drinking less is always lower risk. The advice is under review, and Australia and Canada have lower limits. There is no known safe amount in pregnancy, so the advice is not to drink then.',
    'The limits are for adults aged 18 and over. Health conditions, medicines, older age and body size can make any alcohol unsafe, so ask your doctor or pharmacist.',
  ],
  sources: ['alcohol', 'healthnz-alcohol'],
  run({ sex, pregnant, d1, d2, d3, d4, d5, d6, d7 }) {
    const week = [d1, d2, d3, d4, d5, d6, d7];
    const total = week.reduce((a, b) => a + b, 0);
    const most = Math.max(...week);
    const free = week.filter((d) => d === 0).length;
    const limit = LIMITS[sex];
    const over = [
      ...(total > limit.week ? ['weekly total'] : []), ...(most > limit.day ? ['daily amount'] : []),
      ...(free < 2 ? ['alcohol-free days'] : []),
    ];
    return {
      results: [
        { label: 'Result', value: pregnant ? (total > 0 ? 'Advice is not to drink' : 'No alcohol, as advised') : over.length === 0 ? 'Within the low-risk advice' : `Outside the advice on ${over.join(', ')}` },
        { label: 'Standard drinks this week', value: num(total, 1) },
        { label: 'Most in one day', value: num(most, 1) },
        { label: 'Alcohol-free days', value: num(free) },
      ],
      charts: [{ type: 'bar', title: 'Your week', labels: DAYS, unit: 'standard drinks', series: [{ name: 'Standard drinks', values: week }] }],
      notes: [
        ...(most > limit.occasion ? [`Your biggest day is over ${limit.occasion} standard drinks, which raises the risk of injury on the day.`] : []),
        'If you drink every day or heavily, do not stop suddenly without medical advice, because withdrawal can be dangerous.',
        'For free, private help call the Alcohol Drug Helpline on 0800 787 797, or Healthline on 0800 611 116.',
      ],
    };
  },
});
