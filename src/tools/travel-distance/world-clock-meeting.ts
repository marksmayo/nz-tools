import { clock, longDate, minutes } from '../../lib/dates';
import { nzToUtc, zoneTime } from '../../lib/dates-time';
import { CITIES, CITY_OPTIONS } from '../../lib/travel-distance';
import { defineTool, ToolError } from '../../lib/types';

const WORK = [8 * 60, 18 * 60];
const inHours = (m: number) => m >= WORK[0] && m < WORK[1];

export default defineTool({
  slug: 'world-clock-meeting',
  category: 'travel-distance',
  title: 'Meeting time across time zones',
  summary: 'Convert a New Zealand meeting time to cities overseas, daylight saving included, and find the hours that suit the most people.',
  keywords: ['nz time to london', 'meeting time zone converter nz', 'nz time to sydney', 'world clock nz'],
  inputs: {
    date: { type: 'date', label: 'Date in New Zealand', default: 'today' },
    time: { type: 'time', label: 'New Zealand time', default: '09:00' },
    cities: { type: 'multi', label: 'Cities', options: CITY_OPTIONS, default: ['sydney', 'singapore', 'london', 'losangeles'] },
  },
  how: [
    'Time zones and daylight saving come from the international time zone database built into your browser, for the exact date you choose. Countries sometimes change their rules at short notice.',
    'The table tests every hour of the New Zealand day and counts how many places, New Zealand included, are between 8 am and 6 pm. It does not check weekends or holidays, so look at the date shown for each city.',
  ],
  run({ date, time, cities }) {
    if (cities.length === 0) throw new ToolError('Choose at least one city.');
    const at = (mins: number) => cities.map((id) => zoneTime(CITIES[id].zone, nzToUtc(date, mins)));
    const hours = Array.from({ length: 24 }, (_, h) => ({ h, n: [h * 60, ...at(h * 60).map((t) => t.mins)].filter(inHours).length }));
    const best = Math.max(...hours.map((x) => x.n));
    const all = cities.length + 1;
    const now = at(minutes(time));
    return {
      results: [
        { label: 'Places in work hours', value: `${[minutes(time), ...now.map((t) => t.mins)].filter(inHours).length} of ${all}` },
        ...cities.map((id, i) => ({ label: CITIES[id].name, value: `${clock(now[i].mins)}, ${longDate(now[i].date)}` })),
        { label: 'Best New Zealand start times', value: hours.filter((x) => x.n === best).map((x) => clock(x.h * 60)).join(', ') },
        { label: 'Places those times suit', value: `${best} of ${all}` },
      ],
      tables: [{
        caption: 'Every hour of the New Zealand day', head: ['New Zealand', ...cities.map((id) => CITIES[id].name)],
        rows: hours.map(({ h }) => [clock(h * 60), ...at(h * 60).map((t) => clock(t.mins))]),
      }],
    };
  },
});
