import { sum } from '../../lib/family-benefits';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const DAY = { type: 'number', min: 0, max: 14, suffix: 'hours' } as const;
export default defineTool({
  slug: 'twenty-hours-ece',
  category: 'family-benefits',
  title: '20 Hours ECE planner',
  summary: 'Plan daycare days to use all 20 free hours, with the 6 hour daily limit, and see how many hours you will be charged for.',
  keywords: ['20 hours ece', '20 hours free childcare nz', 'ece 6 hours a day limit', 'free kindy hours'],
  inputs: {
    mon: { ...DAY, label: 'Monday', default: 8 },
    tue: { ...DAY, label: 'Tuesday', default: 8 },
    wed: { ...DAY, label: 'Wednesday', default: 8 },
    thu: { ...DAY, label: 'Thursday', default: 0 },
    fri: { ...DAY, label: 'Friday', default: 0 },
    fee: { type: 'number', label: 'Hourly fee for other hours', default: 8.5, min: 0, max: 100, prefix: '$' },
  },
  how: [
    '20 Hours ECE covers children aged 3, 4 and 5 for up to 6 hours a day and 20 hours a week at places that offer it. Three long days only use 18 free hours, so a fourth day can add 2 more.',
    'Services can set their own minimum hours, session times and optional charges, so check which hours yours will treat as free. You can split the 20 hours between two services.',
  ],
  sources: ['govt'],
  run({ mon, tue, wed, thu, fri, fee }) {
    const days = [mon, tue, wed, thu, fri];
    const total = sum(days);
    let left = 20;
    const free = days.map((h) => {
      const used = Math.min(h, 6, left);
      left -= used;
      return used;
    });
    const charged = total - sum(free);
    return {
      results: [
        { label: 'Free hours used', value: `${num(20 - left)} of 20` },
        { label: 'Hours you pay for', value: num(charged) },
        { label: 'Weekly cost', value: money(charged * fee) },
        { label: 'Value of the free hours', value: money((20 - left) * fee) },
      ],
      tables: [{
        caption: 'Your week', head: ['Day', 'Hours there', 'Free', 'Charged'],
        rows: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d, i) => [d, num(days[i]), num(free[i]), num(days[i] - free[i])]),
      }],
      notes: left > 0 ? [`You have ${num(left)} free hours left. Shorter days or an extra day would use them.`] : [],
    };
  },
});
