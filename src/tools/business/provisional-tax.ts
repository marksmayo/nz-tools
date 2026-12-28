import { longDate, ymd } from '../../lib/dates';
import { nextWorkingDay } from '../../lib/business';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

const THRESHOLD = 5_000;

export default defineTool({
  slug: 'provisional-tax',
  category: 'business',
  title: 'Provisional tax calculator',
  summary: 'Work out standard uplift provisional tax from last year’s tax bill, split into instalments with the date each is due.',
  keywords: ['provisional tax calculator nz', 'provisional tax dates 2027', '105% uplift', 'provisional tax instalments'],
  inputs: {
    rit: { type: 'number', label: 'Residual income tax', default: 18_000, min: 0, max: 100_000_000, prefix: '$', help: 'The tax left to pay on that year’s return after PAYE and credits.' },
    basis: { type: 'select', label: 'That is from', options: { last: 'Last year’s return', before: 'The year before, as last year is not filed yet' }, default: 'last' },
    year: { type: 'number', label: 'Tax year ending 31 March', default: 2027, min: 2023, max: 2035, integer: true },
    instalments: { type: 'select', label: 'GST returns', options: { three: 'Monthly, two-monthly or not registered', two: 'Six-monthly' }, default: 'three' },
  },
  how: [
    'You usually pay provisional tax when your residual income tax was over $5,000. The standard option is last year’s residual income tax plus 5%. If last year’s return is not filed yet because you have an extension, it is the year before plus 10%.',
    'With a 31 March balance date, instalments fall due on 28 August, 15 January and 7 May. People who file GST every six months pay in two, on 28 October and 7 May. Due dates on a weekend or national public holiday move to the next working day.',
    'The estimation, ratio and accounting income methods, and other balance dates, are not covered. If your tax for the year turns out higher than you have paid, interest can apply: 8.97% a year on underpayments from 16 January 2026.',
  ],
  sources: ['ird-provisional', 'ird-uomi'],
  run({ rit, basis, year, instalments }) {
    const needed = rit > THRESHOLD;
    const total = needed ? rit * (basis === 'last' ? 1.05 : 1.1) : 0;
    const dates = (instalments === 'three' ? [ymd(year - 1, 8, 28), ymd(year, 1, 15), ymd(year, 5, 7)] : [ymd(year - 1, 10, 28), ymd(year, 5, 7)])
      .map(nextWorkingDay);
    const each = total / dates.length;
    return {
      results: [
        { label: 'Provisional tax for the year', value: money(total) },
        { label: 'Each instalment', value: money(each) },
        { label: 'First instalment due', value: longDate(dates[0]) },
        { label: 'Last instalment due', value: longDate(dates[dates.length - 1]) },
      ],
      tables: needed ? [{ caption: `Instalments for the year ending 31 March ${year}`, head: ['Due', 'Amount'], rows: dates.map((d) => [longDate(d), money(each)]) }] : [],
      notes: needed ? [] : ['At $5,000 or less you do not have to pay provisional tax. You pay the bill in one go after the year ends.'],
    };
  },
});
