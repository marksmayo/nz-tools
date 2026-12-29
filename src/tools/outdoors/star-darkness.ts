import { addDays, clock, MONTHS, ymd, year } from '../../lib/dates';
import { hm, pct } from '../../lib/format';
import { illumination, nzTime } from '../../lib/outdoors';
import { sunTimes } from '../../lib/sun';
import { nightLength } from '../../lib/zones';
import { defineTool } from '../../lib/types';
import { town, TOWN_OPTIONS, type Town } from '../../data/towns';

const five = (m: number) => Math.round(m / 5) * 5;
/** Start and end of full darkness, minutes after midnight on the first date (end can pass 1440). */
const dark = (iso: string, p: Town, zenith = 108) => ({ from: sunTimes(iso, p, zenith).set, to: sunTimes(addDays(iso, 1), p, zenith).rise + 1440 });

export default defineTool({
  slug: 'star-darkness',
  category: 'outdoors',
  title: 'Dark sky and stargazing times',
  summary: 'Find when the sky gets fully dark for stargazing in your town, when dawn begins, and how bright the moon will be that night.',
  keywords: ['astronomical twilight nz', 'when does it get fully dark', 'stargazing nz tonight', 'milky way dark sky times nz'],
  inputs: {
    town: { type: 'select', label: 'Nearest town', options: TOWN_OPTIONS, default: 'timaru' },
    date: { type: 'date', label: 'Evening of', default: 'today' },
  },
  how: [
    'The sky is fully dark once the Sun is 18 degrees below the horizon (the end of astronomical twilight) and until it climbs back to 18 degrees below before dawn.',
    'Times use New Zealand clock time with daylight saving, and are rounded to 5 minutes because hills and air conditions shift them slightly. Moonlight is the share of the moon lit at midnight.',
  ],
  run({ town: id, date }) {
    const p = town(id);
    const d = dark(date, p);
    const moon = illumination(nzTime(date, 24));
    const y = year(date);
    return {
      results: [
        { label: 'Fully dark from', value: clock(five(d.from)) },
        { label: 'Fully dark until', value: clock(five(d.to)) },
        { label: 'Hours of full darkness', value: hm(nightLength(date, five(d.from), five(d.to))) },
        { label: 'Sunset', value: clock(five(dark(date, p, 90.833).from)) },
        { label: 'Moon lit at midnight', value: pct(moon * 100, 0) },
        { label: 'Moonlight', value: moon < 0.25 ? 'Dark: good for faint stars' : moon < 0.6 ? 'Some moonlight' : 'Bright: hides faint stars while the moon is up' },
      ],
      charts: [{
        type: 'line', title: `Full darkness on the 15th of each month in ${p.name}`, labels: MONTHS.map((m) => m.slice(0, 3)), unit: 'hours',
        series: [{ name: 'Full darkness', values: MONTHS.map((_, i) => { const n = dark(ymd(y, i + 1, 15), p); return Math.round((n.to - n.from) / 6) / 10; }) }],
      }],
      notes: ['Moonrise and moonset are not worked out here. A bright moon only matters while it is above the horizon.', 'Cloud and town lights matter more than anything else. Give your eyes 20 minutes to adjust, and use a red light.'],
    };
  },
});
