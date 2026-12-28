import { RATES } from '../../data/rates';
import { diffDays, shortDate, year, ymd } from '../../lib/dates';
import { money, num } from '../../lib/format';
import { govtContribution } from '../../lib/kiwisaver-retirement';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'kiwisaver-government-contribution',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver government contribution top-up',
  summary: 'Find out how much more to put into KiwiSaver by 30 June to get the full $260.72 government contribution.',
  keywords: ['kiwisaver government contribution', 'kiwisaver top up 30 june', '$260.72 kiwisaver', '$1042.86 kiwisaver'],
  inputs: {
    today: { type: 'date', label: 'Today’s date', default: 'today' },
    soFar: { type: 'number', label: 'You have put in since 1 July', default: 500, min: 0, max: 10_000_000, prefix: '$', help: 'Your own contributions only. Your provider’s app or myIR shows this.' },
    weekly: { type: 'number', label: 'You still put in', default: 15, min: 0, max: 100_000, prefix: '$', suffix: 'a week', help: 'Your own share from your pay, until 30 June.' },
    age: { type: 'number', label: 'Your age', default: 35, min: 16, max: 64, integer: true, suffix: 'years', help: 'You qualify from 16 until you reach the age for NZ Super.' },
    income: { type: 'number', label: 'Taxable income', default: 60_000, min: 0, max: 100_000_000, prefix: '$', suffix: 'a year' },
  },
  how: [
    'The KiwiSaver year runs from 1 July to 30 June. The government adds 25 cents for each dollar you put in, up to $260.72. You need to put in $1,042.86 to get all of it.',
    'Employer contributions do not count towards the $1,042.86. You must mainly live in New Zealand and earn $180,000 or less.',
    'If you joined, turned 16 or turned 65 part way through the year, the most you can get is reduced to match. Allow a few working days for a payment to reach your provider before 30 June.',
  ],
  sources: ['ird-kiwisaver', 'ird-kiwisaver-government'],
  run({ today, soFar, weekly, income }) {
    if (income > RATES.kiwisaver.govtIncomeCap) {
      throw new ToolError('There is no government contribution when your taxable income is over $180,000.');
    }
    const thisYear = ymd(year(today), 6, 30);
    const end = today <= thisYear ? thisYear : ymd(year(today) + 1, 6, 30);
    const weeks = Math.floor(diffDays(today, end) / 7);
    const total = soFar + weekly * weeks;
    const topUp = Math.max(0, RATES.kiwisaver.contributionForMax - total);
    const now = govtContribution(total, income);
    return {
      results: [
        { label: 'Top-up needed', value: money(topUp) },
        { label: 'Pay it before', value: shortDate(end) },
        { label: 'Government adds without a top-up', value: money(now) },
        { label: 'Extra from the government if you top up', value: money(RATES.kiwisaver.govtMax - now) },
        { label: 'You will have put in by 30 June', value: money(total) },
        { label: 'Full weeks left', value: num(weeks) },
      ],
    };
  },
});
