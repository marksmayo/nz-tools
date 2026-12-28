import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'working-from-home-savings',
  category: 'work-leave',
  title: 'Working from home savings',
  summary: 'Weigh the commute, parking and lunches you save by working from home against the extra power, and count the hours back.',
  keywords: ['working from home savings nz', 'wfh cost calculator', 'work from home power bill', 'hybrid work savings'],
  inputs: {
    days: { type: 'number', label: 'Days at home each week', default: 2, min: 0.5, max: 7, suffix: 'days' },
    weeks: { type: 'number', label: 'Working weeks a year', default: 46, min: 1, max: 52, suffix: 'weeks' },
    commute: { type: 'number', label: 'Commute cost saved a day', default: 18, min: 0, max: 500, prefix: '$', help: 'Fuel, parking or fares there and back.' },
    food: { type: 'number', label: 'Coffee and lunch saved a day', default: 10, min: 0, max: 200, prefix: '$' },
    time: { type: 'number', label: 'Travel time saved a day', default: 70, min: 0, max: 600, suffix: 'minutes' },
    watts: { type: 'number', label: 'Extra power used', default: 900, min: 0, max: 10_000, suffix: 'watts', help: 'A laptop and screen use about 100 W. A heat pump might average 800 W on a cold day. These are estimates.' },
    hours: { type: 'number', label: 'Hours that is running', default: 8, min: 0, max: 24, suffix: 'hours a day' },
    price: { type: 'number', label: 'Power price', default: 35, min: 0, max: 200, suffix: 'cents a kWh', help: 'An estimate. Check your power bill.' },
  },
  how: [
    'Savings are the commute and food you skip. The cost is watts times hours, turned into kWh and priced at your rate, for every day at home.',
    'Heating is only needed for part of the year, so use a yearly average or run the numbers for winter and summer separately. Employees cannot claim home office costs against wages, though an employer can pay some tax-free allowances.',
  ],
  run({ days, weeks, commute, food, time, watts, hours, price }) {
    const total = days * weeks;
    const saved = (commute + food) * total;
    const power = ((watts * hours) / 1000) * (price / 100) * total;
    return {
      results: [
        { label: 'Better off a year', value: money(saved - power, 0) },
        { label: 'Commute and food saved', value: money(saved, 0) },
        { label: 'Extra power', value: money(power, 0) },
        { label: 'Hours back a year', value: num((time * total) / 60, 0) },
        { label: 'Net gain each day at home', value: money((saved - power) / total) },
      ],
    };
  },
});
