import { addDays, diffDays, easter, longDate, shortDate, ymd } from '../../lib/dates';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'easter-date',
  category: 'dates-time',
  title: 'Easter date calculator',
  summary: 'Find Good Friday, Easter Sunday and Easter Monday for any year from 1900 to 2199, and see when Easter falls near ANZAC Day.',
  keywords: ['when is easter 2027', 'easter 2028 nz', 'good friday date', 'easter monday 2027'],
  inputs: { year: { type: 'number', label: 'Year', default: 2027, min: 1900, max: 2199, integer: true } },
  how: [
    'Easter Sunday is the first Sunday after the first full moon on or after 21 March, using church tables for the moon instead of the real one. The tool uses the standard formula for the Gregorian calendar. Orthodox churches use a different calendar.',
    'Good Friday and Easter Monday are public holidays in New Zealand. Easter Sunday is not, although most shops must close unless the council allows trading. Schools also close on Easter Tuesday.',
  ],
  sources: ['public-holidays'],
  run({ year }) {
    const sunday = easter(year);
    const anzac = diffDays(addDays(sunday, 1), ymd(year, 4, 25));
    return {
      results: [
        { label: 'Easter Sunday', value: longDate(sunday) },
        { label: 'Good Friday', value: longDate(addDays(sunday, -2)) },
        { label: 'Easter Monday', value: longDate(addDays(sunday, 1)) },
        { label: 'Shrove Tuesday (pancake day)', value: longDate(addDays(sunday, -47)) },
        { label: 'ANZAC Day', value: anzac >= 0 && anzac <= 6 ? 'Within a week after Easter Monday' : anzac < 0 ? 'Falls inside the Easter weekend' : 'Not close to Easter' },
      ],
      tables: [{ caption: 'Easter in the next 10 years', head: ['Year', 'Good Friday', 'Easter Sunday', 'Easter Monday'], rows: Array.from({ length: 10 }, (_, i) => easter(year + i)).map((e) => [e.slice(0, 4), shortDate(addDays(e, -2)), shortDate(e), shortDate(addDays(e, 1))]) }],
    };
  },
});
