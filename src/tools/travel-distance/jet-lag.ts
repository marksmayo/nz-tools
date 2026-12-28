import { nzToUtc, zoneOffset } from '../../lib/dates-time';
import { num, plural } from '../../lib/format';
import { CITIES, CITY_OPTIONS } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'jet-lag',
  category: 'travel-distance',
  title: 'Jet lag recovery planner',
  summary: 'See how many hours your body clock has to shift between New Zealand and another city, and roughly how many days it may take.',
  keywords: ['jet lag calculator nz', 'jet lag recovery days', 'jet lag nz to london', 'body clock travel'],
  inputs: {
    city: { type: 'select', label: 'City', options: CITY_OPTIONS, default: 'losangeles' },
    way: { type: 'select', label: 'Direction', options: { out: 'New Zealand to the city', home: 'The city to New Zealand' }, default: 'out' },
    date: { type: 'date', label: 'Travel date', default: 'today' },
    days: { type: 'number', label: 'Days at your destination', default: 14, min: 1, max: 365, integer: true },
  },
  how: [
    'The shift is the difference between the two clocks, taken the short way round, so it is never more than 12 hours. What matters is the clock change, not the direction the plane flies.',
    'Moving your body clock earlier is harder than moving it later. This tool uses a common rule of thumb: about one day for each hour earlier, and about two days for every three hours later. People vary a lot.',
    'This is general information. If you take medicine at set times or have a sleep condition, ask your pharmacist or doctor before you travel.',
  ],
  run({ city, way, date, days }) {
    const utc = nzToUtc(date, 720);
    const ahead = (zoneOffset(CITIES[city].zone, utc) - zoneOffset('Pacific/Auckland', utc)) / 60;
    const raw = way === 'out' ? ahead : -ahead;
    const shift = ((raw % 24) + 36) % 24 - 12;
    const hours = Math.abs(shift);
    const earlier = shift > 0;
    const recover = Math.ceil(earlier ? hours : (hours * 2) / 3);
    const direction = hours === 0 ? 'No change' : earlier ? 'Earlier: sleep and wake sooner' : 'Later: stay up and sleep in';
    const light = earlier ? 'Go to bed 30 to 60 minutes earlier each night for a few days before you leave, and get morning light once you have adjusted a little.'
      : 'Go to bed 30 to 60 minutes later each night for a few days before you leave, and get evening light when you arrive.';
    const labels = Array.from({ length: Math.min(recover, 12) + 1 }, (_, i) => String(i));
    return {
      results: [
        { label: 'Rough recovery time', value: plural(recover, 'day') },
        { label: 'Body clock shift', value: `${num(hours, 2)} hours` },
        { label: 'Which way', value: direction },
        { label: 'Days left once adjusted', value: plural(Math.max(0, days - recover), 'day') },
      ],
      charts: [{
        type: 'line', title: 'Hours still out of step', labels, xLabel: 'Days after landing', unit: 'hours',
        series: [{ name: 'Hours', values: labels.map((_, i) => Math.max(0, hours - i * (earlier ? 1 : 1.5))) }],
      }],
      notes: hours > 0 ? [light] : ['The clocks match, so expect tiredness from the trip but little jet lag.'],
    };
  },
});
