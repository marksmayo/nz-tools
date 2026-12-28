import { nzToUtc, zoneTime } from '../../lib/dates-time';
import { clock, minutes, shortDate } from '../../lib/dates';
import { hm, num } from '../../lib/format';
import { distanceKm } from '../../lib/geo';
import { CITIES, CITY_OPTIONS, kmText, NZ_AIRPORT_OPTIONS, NZ_AIRPORTS } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

/** Longer than any scheduled non-stop flight from New Zealand in 2026. */
const NONSTOP_KM = 15_000;

export default defineTool({
  slug: 'flight-time',
  category: 'travel-distance',
  title: 'Flight time from New Zealand',
  summary: 'Estimate the distance and flying hours from New Zealand to world cities, and the local time when you land.',
  keywords: ['flight time from auckland', 'how long is the flight to london', 'flight distance nz', 'arrival time calculator flight'],
  inputs: {
    from: { type: 'select', label: 'Leaving from', options: NZ_AIRPORT_OPTIONS, default: 'akl' },
    to: { type: 'select', label: 'Flying to', options: CITY_OPTIONS, default: 'singapore' },
    date: { type: 'date', label: 'Departure date', default: 'today' },
    time: { type: 'time', label: 'Departure time in New Zealand', default: '10:00' },
    stop: { type: 'number', label: 'Time spent at stopovers', default: 0, min: 0, max: 72, suffix: 'hours' },
  },
  how: [
    'Distance is the great-circle path between airports. Flying time is estimated as 30 minutes for take-off and landing plus the distance at 850 km/h.',
    'Real flights vary by an hour or more on long routes because of winds and routing. Flights heading west across the Tasman usually take longer than flights heading home. Your airline has the scheduled time. The tool does not check whether a direct service exists.',
  ],
  run({ from, to, date, time, stop }) {
    const a = NZ_AIRPORTS[from];
    const b = CITIES[to];
    const km = distanceKm(a, b);
    const flying = 30 + (km / 850) * 60;
    const total = Math.round(flying + stop * 60);
    const land = zoneTime(b.zone, nzToUtc(date, minutes(time)) + total * 60_000);
    return {
      results: [
        { label: 'Estimated flying time', value: hm(flying) },
        { label: 'Distance', value: kmText(km) },
        { label: 'Total travel time', value: hm(total) },
        { label: 'Lands (local time)', value: `${clock(land.mins)}, ${shortDate(land.date)}` },
        { label: 'Likely needs a stop', value: km > NONSTOP_KM ? 'Yes' : 'Not for range' },
      ],
      tables: [{
        caption: `Other cities from ${a.name}`, head: ['City', 'Distance', 'Flying time', 'Share of the way round the world'],
        rows: Object.values(CITIES).map((c) => ({ c, d: distanceKm(a, c) })).sort((x, y) => x.d - y.d)
          .map(({ c, d }) => [c.name, kmText(d), hm(30 + (d / 850) * 60), `${num((d / 40_030) * 100, 0)}%`]),
      }],
    };
  },
});
