import { money, num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'public-transport-cap',
  category: 'travel-distance',
  title: 'Bus fare weekly cap calculator',
  summary: 'See whether you will reach the weekly fare cap on buses and trains, what each extra trip costs, and what the cap saves you.',
  keywords: ['at hop weekly cap', 'auckland fare cap $50', 'bus fare calculator nz', 'public transport weekly cost'],
  inputs: {
    fare: { type: 'number', label: 'Fare for one trip', default: 5, min: 0.1, max: 100, prefix: '$', help: 'An example. Use the card fare for your zones.' },
    trips: { type: 'number', label: 'Trips in 7 days', default: 12, min: 0, max: 100, integer: true },
    cap: { type: 'number', label: 'Weekly cap', default: 50, min: 1, max: 500, prefix: '$', help: 'Auckland is $50. Change it if your region has a different cap.' },
    weeks: { type: 'number', label: 'Weeks you travel in a year', default: 46, min: 1, max: 52, integer: true },
    drive: { type: 'number', label: 'Driving and parking instead', default: 15, min: 0, max: 500, prefix: '$', suffix: 'a day', help: 'An estimate for a return trip.' },
  },
  how: [
    'You pay your fare for each trip until the total reaches the cap. After that, trips are free until the 7 days end.',
    'Auckland caps AT HOP travel on buses, trains and inner harbour ferries at $50 for 7 days, counted from the day you first tag on. Mid and outer harbour ferries are not included. Other regions set their own rules, so check with your council.',
    'The driving comparison treats two trips as one day of driving.',
  ],
  sources: ['at-fare-cap'],
  run({ fare, trips, cap, weeks, drive }) {
    const full = fare * trips;
    const pay = Math.min(full, cap);
    const reach = Math.ceil(cap / fare - 1e-9);
    const labels = Array.from({ length: 21 }, (_, i) => String(i));
    return {
      results: [
        { label: 'You pay each week', value: money(pay) },
        { label: 'Saved by the cap each week', value: money(full - pay) },
        { label: 'Trips to reach the cap', value: plural(reach, 'trip') },
        { label: 'Cost per trip', value: trips ? money(pay / trips) : 'No trips' },
        { label: 'Cost for the year', value: money(pay * weeks) },
        { label: 'Driving instead each week', value: money(Math.ceil(trips / 2) * drive) },
      ],
      charts: [{
        type: 'line', title: 'Weekly cost by number of trips', labels, xLabel: 'Trips', format: 'money',
        series: [{ name: 'With the cap', values: labels.map((_, i) => Math.min(i * fare, cap)) }, { name: 'Without a cap', values: labels.map((_, i) => i * fare) }],
      }],
      notes: [trips >= reach ? 'You reach the cap, so any extra trips this week are free.' : `${num(reach - trips)} more trips would take you to the cap.`],
    };
  },
});
