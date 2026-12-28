import { addDays, clock, shortDate } from '../../lib/dates';
import { town, TOWN_OPTIONS } from '../../data/towns';
import { hm, num } from '../../lib/format';
import { noonElevation, sunTimes } from '../../lib/sun';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'sunrise-sunset',
  category: 'dates-time',
  title: 'Sunrise and sunset times',
  summary: 'Find sunrise, sunset, first light and last light for New Zealand towns on any date, with the week ahead.',
  keywords: ['sunrise time nz', 'sunset time auckland', 'what time does it get dark nz', 'first light nz'],
  inputs: {
    place: { type: 'select', label: 'Town', options: TOWN_OPTIONS, default: 'auckland' },
    date: { type: 'date', label: 'Date', default: 'today' },
  },
  how: [
    'Times come from standard equations for the position of the sun and are good to a few minutes at sea level with a clear horizon. Hills make the sun rise later and set earlier. Daylight saving is included.',
    'First and last light are civil twilight, when the sun is 6 degrees below the horizon. For boating, aviation or hunting rules, use the official tables from Land Information New Zealand.',
  ],
  sources: ['linz'],
  run({ place, date }) {
    const p = town(place);
    const sun = sunTimes(date, p);
    const light = sunTimes(date, p, 96);
    const change = Math.round((sunTimes(addDays(date, 1), p).dayLength - sun.dayLength) * 60);
    return {
      results: [
        { label: 'Sunrise', value: clock(sun.rise) },
        { label: 'Sunset', value: clock(sun.set) },
        { label: 'Daylight', value: hm(sun.dayLength) },
        { label: 'First light', value: clock(light.rise) },
        { label: 'Last light', value: clock(light.set) },
        { label: 'Sun is highest at', value: `${clock(sun.noon)}, ${num(noonElevation(date, p.lat), 0)}° up` },
        { label: 'Tomorrow is', value: `${num(Math.abs(change))} seconds ${change < 0 ? 'shorter' : 'longer'}` },
      ],
      tables: [{
        caption: `The next 7 days in ${p.name}`, head: ['Date', 'Sunrise', 'Sunset', 'Daylight'],
        rows: Array.from({ length: 7 }, (_, i) => addDays(date, i)).map((d) => {
          const s = sunTimes(d, p);
          return [shortDate(d), clock(s.rise), clock(s.set), hm(s.dayLength)];
        }),
      }],
    };
  },
});
