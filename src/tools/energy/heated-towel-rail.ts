import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'heated-towel-rail',
  category: 'energy',
  title: 'Heated towel rail running cost',
  summary: 'Compare the yearly cost of leaving heated towel rails on all the time with using a timer, and how soon a timer pays off.',
  keywords: ['heated towel rail cost to run nz', 'towel rail timer savings', 'leave towel rail on all day'],
  inputs: {
    watts: { type: 'number', label: 'Rail power', default: 80, min: 10, max: 1000, suffix: 'W', help: 'On the label. Many are 60 to 120 W.' },
    rails: { type: 'number', label: 'Number of rails', default: 1, min: 1, max: 20, integer: true },
    hours: { type: 'number', label: 'Hours on with a timer', default: 6, min: 0, max: 24, suffix: 'hours a day' },
    timer: { type: 'number', label: 'Cost of each timer', default: 120, min: 0, max: 2000, prefix: '$', help: 'Estimate. Hard-wired timers need an electrician.' },
    price: POWER_PRICE,
  },
  how: ['Watts times hours times 365 days gives yearly power. The saving is the power not used outside timer hours, and the payback divides the timer cost by it.'],
  run({ watts, rails, hours, timer, price }) {
    const year = (h: number) => dollars((watts * rails * h * 365) / 1000, price);
    const saving = year(24) - year(hours);
    return {
      results: [
        { label: 'Cost on all the time', value: `${money(year(24))} a year` },
        { label: 'Cost with a timer', value: `${money(year(hours))} a year` },
        { label: 'Saving a year', value: money(saving) },
        { label: 'Timer pays off in', value: saving > 0 ? `${num((timer * rails) / (saving / 12), 1)} months` : 'Never' },
      ],
      charts: [{ type: 'bar', title: 'Yearly cost by hours on', labels: ['2', '4', '6', '8', '12', '24'], xLabel: 'Hours a day', format: 'money', series: [{ name: 'Cost a year', values: [2, 4, 6, 8, 12, 24].map(year) }] }],
    };
  },
});
