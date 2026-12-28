import { diffDays, longDate, year, ymd } from '../../lib/dates';
import { money, pct, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const WEEKLY = { single: 20.46, family: 31.82 };
export default defineTool({
  slug: 'winter-energy-payment',
  category: 'family-benefits',
  title: 'Winter Energy Payment calculator',
  summary: 'Work out your weekly Winter Energy Payment and the season total from 1 May to 1 October, even if you start part way through.',
  keywords: ['winter energy payment', 'winter energy payment 2027', 'winter energy payment how much', 'winz winter payment'],
  inputs: {
    who: { type: 'select', label: 'You are', options: { single: 'Single with no dependent children', family: 'A couple, or have dependent children' }, default: 'single' },
    start: { type: 'date', label: 'You start getting a benefit or pension', default: '2027-05-01', help: 'If you already get one, use 1 May.' },
    power: { type: 'number', label: 'Extra power and heating in winter', default: 35, min: 0, max: 5000, prefix: '$', suffix: 'a week' },
  },
  how: [
    'In the 2026 season the payment was $20.46 a week for single people with no dependent children, and $31.82 a week for couples and people with dependent children. The season runs from 1 May to 1 October.',
    'It is paid automatically with a main benefit, NZ Super or a Veteran\'s Pension. We use the 2026 rates and count part weeks by the day, so your actual total can differ slightly. Work and Income can confirm the rate for later years and what happens if you travel overseas.',
  ],
  sources: ['wi-winter-energy'],
  run({ who, start, power }) {
    const opens = ymd(year(start), 5, 1);
    const closes = ymd(year(start), 10, 1);
    if (start > closes) throw new ToolError('The season has ended by that date. Choose 1 May of the next year.');
    const from = [start, opens].sort()[1];
    const days = diffDays(from, closes) + 1;
    const weekly = WEEKLY[who];
    return {
      results: [
        { label: 'Weekly payment', value: money(weekly) },
        { label: 'Season total', value: money((weekly / 7) * days) },
        { label: 'Paid from', value: longDate(from) },
        { label: 'Days in the season for you', value: plural(days, 'day') },
        { label: 'Share of extra winter costs covered', value: power === 0 ? 'No extra costs entered' : pct((weekly / power) * 100, 0) },
      ],
    };
  },
});
